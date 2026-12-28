import { Inject, Injectable } from "@nestjs/common";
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
}
