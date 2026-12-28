import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
} from "@nestjs/common";
import { randomUUID } from "node:crypto";
import type { Actor } from "../auth/auth.service.js";
import { RateLimitService } from "../common/rate-limit.service.js";
import { DatabaseService, isDuplicate } from "../database/database.service.js";
import { allowedTransition } from "../policy.js";
import {
  AppointmentModel,
  type Appointment,
  type AppointmentInput,
  type Decision,
} from "./appointment.model.js";
@Injectable()
export class AppointmentsService {
  constructor(
    @Inject(DatabaseService) private readonly db: DatabaseService,
    @Inject(RateLimitService) private readonly rate: RateLimitService,
  ) {}
  async list(actor: Actor) {
    const appointments = await this.db.use(AppointmentModel);
    return appointments
      .find(actor.role === "staff" ? {} : { userId: { $in: actor.ids } }, {
        _id: 0,
      })
      .sort({ date: 1, time: 1 })
      .limit(500)
      .lean();
  }
  async create(actor: Actor, { name, ...data }: AppointmentInput) {
    if (actor.guest && !name)
      throw new BadRequestException("Isi nama agar mentor dapat mengenalimu.");
    await this.rate.hit("appointment:" + actor.userId, 10);
    const item: Appointment = {
      ...data,
      id: randomUUID(),
      userId: actor.userId,
      name: actor.guest ? `${name} (tamu)` : actor.name,
      status: "Menunggu",
      active: true,
      createdAt: new Date(),
    };
    const appointments = await this.db.use(AppointmentModel);
    try {
      await appointments.create(item);
    } catch (e) {
      if (isDuplicate(e))
        throw new ConflictException(
          "Slot mentor sudah dipesan. Pilih waktu lain.",
        );
      throw e;
    }
    return item;
  }
  async decide(actor: Actor, id: string, status: Decision) {
    const appointments = await this.db.use(AppointmentModel);
    const a = await appointments.findOne({ id }).lean();
    if (
      !a ||
      !allowedTransition(actor.role, actor.ids.includes(a.userId), status)
    )
      throw new ForbiddenException();
    if (a.status !== "Menunggu")
      throw new ConflictException("Appointment sudah diproses");
    // Filter status mencegah dua keputusan bersamaan saling menimpa.
    const changed = await appointments.updateOne(
      { id, status: "Menunggu" },
      {
        $set: {
          status,
          active: status === "Disetujui",
          updatedAt: new Date(),
          reviewedBy: actor.userId,
        },
      },
    );
    if (!changed.modifiedCount)
      throw new ConflictException("Appointment telah diperbarui");
  }
}
