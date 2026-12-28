import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { randomUUID } from "node:crypto";
import type { Actor } from "../auth/auth.service.js";
import { RateLimitService } from "../common/rate-limit.service.js";
import { DatabaseService, isDuplicate } from "../database/database.service.js";
import { allowedTransition, futureDate } from "../policy.js";
import {
  AppointmentModel,
  type Appointment,
  type AppointmentEdit,
  type AppointmentInput,
  type Decision,
} from "./appointment.model.js";
const SLOT_TAKEN = "Slot mentor sudah dipesan. Pilih waktu lain.";
const MAX_PENDING = 3;
const GUESTS_PER_HOUR = 30;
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
    const appointments = await this.db.use(AppointmentModel);
    // Hanya anggota server dengan role yang langsung mengunci slot. Pengajuan tamu
    // baru mengunci slot saat disetujui, sehingga slot tidak dapat dihabiskan.
    const trusted = actor.role === "staff";
    if (!trusted) {
      const today = new Date(Date.now() + 7 * 3600000)
        .toISOString()
        .slice(0, 10);
      const pending = await appointments.countDocuments({
        userId: { $in: actor.ids },
        status: "Menunggu",
        date: { $gte: today },
      });
      if (pending >= MAX_PENDING)
        throw new HttpException(
          "Kamu masih punya 3 pengajuan yang menunggu keputusan.",
          429,
        );
      const { mentor, date, time } = data;
      if (await appointments.exists({ mentor, date, time, active: true }))
        throw new ConflictException(SLOT_TAKEN);
      await this.rate.quota("appointment:guests", GUESTS_PER_HOUR, 3600);
    }
    const item: Appointment = {
      ...data,
      id: randomUUID(),
      userId: actor.userId,
      name: actor.guest ? `${name} (tamu)` : actor.name,
      status: "Menunggu",
      active: trusted,
      createdAt: new Date(),
    };
    await this.reserve(() => appointments.create(item));
    return item;
  }
  // Index unik menolak dua appointment aktif pada slot yang sama.
  private async reserve<T>(write: () => Promise<T>) {
    try {
      return await write();
    } catch (e) {
      if (isDuplicate(e)) throw new ConflictException(SLOT_TAKEN);
      throw e;
    }
  }
  async edit(actor: Actor, id: string, data: AppointmentEdit) {
    const appointments = await this.db.use(AppointmentModel);
    const old = await appointments.findOne({ id }).lean();
    if (!old) throw new NotFoundException("Data tidak ditemukan");
    if (
      (old.date !== data.date || old.time !== data.time) &&
      !futureDate(data.date, data.time)
    )
      throw new BadRequestException(
        "Pilih jam bulat pada tanggal mendatang, maksimal satu tahun.",
      );
    // Pengajuan tamu yang masih menunggu tidak mengunci slot.
    const active =
      data.status === "Disetujui" ||
      (data.status === "Menunggu" && !old.userId.startsWith("guest:"));
    const { matchedCount } = await this.reserve(() =>
      appointments.updateOne(
        { id },
        {
          $set: {
            ...data,
            active,
            updatedAt: new Date(),
            reviewedBy: actor.userId,
          },
        },
      ),
    );
    if (!matchedCount) throw new NotFoundException("Data tidak ditemukan");
  }
  async remove(id: string) {
    const appointments = await this.db.use(AppointmentModel);
    const { deletedCount } = await appointments.deleteOne({ id });
    if (!deletedCount) throw new NotFoundException("Data tidak ditemukan");
  }
  async decide(actor: Actor, id: string, status: Decision) {
    const appointments = await this.db.use(AppointmentModel);
    const a = await appointments.findOne({ id }).lean();
    if (
      !a ||
      !allowedTransition(actor.role, actor.ids.includes(a.userId), status)
    )
      throw new ForbiddenException(
        "Kamu tidak dapat mengubah appointment ini.",
      );
    if (a.status !== "Menunggu")
      throw new ConflictException("Appointment sudah diproses");
    // Filter status mencegah dua keputusan bersamaan saling menimpa.
    const changed = await this.reserve(() =>
      appointments.updateOne(
        { id, status: "Menunggu" },
        {
          $set: {
            status,
            active: status === "Disetujui",
            updatedAt: new Date(),
            reviewedBy: actor.userId,
          },
        },
      ),
    );
    if (!changed.modifiedCount)
      throw new ConflictException("Appointment telah diperbarui");
  }
}
