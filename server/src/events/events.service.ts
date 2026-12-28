import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { randomUUID } from "node:crypto";
import type { Actor } from "../auth/auth.service.js";
import { DatabaseService } from "../database/database.service.js";
import { futureDate } from "../policy.js";
import { EventModel, type Event, type EventInput } from "./event.model.js";
@Injectable()
export class EventsService {
  constructor(@Inject(DatabaseService) private readonly db: DatabaseService) {}
  async list(actor: Actor) {
    const events = await this.db.use(EventModel);
    const since = new Date(Date.now() - 32 * 86400000)
      .toISOString()
      .slice(0, 10);
    const items = await events
      .find({ date: { $gte: since } }, { _id: 0, createdBy: 0 })
      .sort({ date: 1 })
      .limit(200)
      .lean();
    // Daftar peserta tidak dikirim ke client, hanya jumlah dan status pengunjung.
    return items.map(({ attendees, ...event }) => {
      const list = attendees || [];
      return {
        ...event,
        registeredCount: list.length,
        registered: actor.ids.some((id) => list.includes(id)),
      };
    });
  }
  async create(actor: Actor, data: EventInput) {
    const event: Event = {
      ...data,
      id: randomUUID(),
      attendees: [],
      createdBy: actor.userId,
    };
    await (await this.db.use(EventModel)).create(event);
    return event;
  }
  async update(id: string, data: EventInput) {
    const events = await this.db.use(EventModel);
    const old = await events.findOne({ id }).lean();
    if (!old) throw new NotFoundException("Data tidak ditemukan");
    // Agenda lampau tetap bisa dikoreksi selama jadwalnya tidak diubah.
    if (
      (old.date !== data.date || old.time !== data.time) &&
      !futureDate(data.date, data.time)
    )
      throw new BadRequestException("Pilih jam bulat pada tanggal mendatang.");
    const { matchedCount } = await events.updateOne(
      { id, $expr: { $lte: [{ $size: "$attendees" }, data.capacity] } },
      { $set: data },
    );
    if (!matchedCount)
      throw new ConflictException(
        "Kapasitas tidak boleh kurang dari jumlah peserta terdaftar.",
      );
  }
  async remove(id: string) {
    const events = await this.db.use(EventModel);
    const { deletedCount } = await events.deleteOne({ id });
    if (!deletedCount) throw new NotFoundException("Data tidak ditemukan");
  }
  async join(actor: Actor, id: string) {
    const events = await this.db.use(EventModel);
    const event = await events.findOne({ id }).lean();
    if (!event) throw new BadRequestException("Agenda tidak ditemukan");
    if (!futureDate(event.date, event.time))
      throw new ConflictException("Pendaftaran sudah ditutup");
    // Cek kapasitas dan pendaftaran dalam satu operasi atomik.
    const updated = await events.updateOne(
      {
        id,
        attendees: { $nin: actor.ids },
        $expr: { $lt: [{ $size: "$attendees" }, "$capacity"] },
      },
      { $addToSet: { attendees: actor.userId } },
    );
    if (!updated.modifiedCount)
      throw new ConflictException("Sudah terdaftar atau kapasitas penuh");
  }
}
