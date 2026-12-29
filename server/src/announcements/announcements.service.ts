import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import type { Actor } from "../auth/auth.service.js";
import { DatabaseService } from "../database/database.service.js";
import {
  AnnouncementModel,
  type AnnouncementInput,
} from "./announcement.model.js";
@Injectable()
export class AnnouncementsService {
  constructor(@Inject(DatabaseService) private readonly db: DatabaseService) {}
  async list() {
    const announcements = await this.db.use(AnnouncementModel);
    return announcements
      .find({}, { _id: 0, createdBy: 0 })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
  }
  async create(actor: Actor, data: AnnouncementInput) {
    const item = { ...data, id: randomUUID(), createdAt: new Date() };
    const announcements = await this.db.use(AnnouncementModel);
    await announcements.create({ ...item, createdBy: actor.userId });
    return item;
  }
  async update(id: string, data: AnnouncementInput) {
    const announcements = await this.db.use(AnnouncementModel);
    const item = await announcements
      .findOneAndUpdate(
        { id },
        { $set: data, ...(data.en ? {} : { $unset: { en: 1 } }) },
        {
          returnDocument: "after",
          projection: { _id: 0, createdBy: 0 },
        },
      )
      .lean();
    if (!item) throw new NotFoundException("Data tidak ditemukan");
    return item;
  }
  async remove(id: string) {
    const announcements = await this.db.use(AnnouncementModel);
    const { deletedCount } = await announcements.deleteOne({ id });
    if (!deletedCount) throw new NotFoundException("Data tidak ditemukan");
  }
}
