import { Inject, Injectable } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import type { Actor } from "../auth/auth.service.js";
import { DatabaseService } from "../database/database.service.js";
import { MaterialModel, type MaterialInput } from "./material.model.js";
@Injectable()
export class MaterialsService {
  constructor(@Inject(DatabaseService) private readonly db: DatabaseService) {}
  async list() {
    const materials = await this.db.use(MaterialModel);
    return materials
      .find({}, { _id: 0, createdBy: 0 })
      .sort({ createdAt: 1 })
      .limit(500)
      .lean();
  }
  async create(actor: Actor, data: MaterialInput) {
    const item = { ...data, id: randomUUID(), createdAt: new Date() };
    const materials = await this.db.use(MaterialModel);
    await materials.create({ ...item, createdBy: actor.userId });
    return item;
  }
}
