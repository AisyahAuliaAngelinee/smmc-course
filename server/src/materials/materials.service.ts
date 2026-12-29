import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { randomUUID } from "node:crypto";
import type { Actor } from "../auth/auth.service.js";
import { CourseModel, isBuiltinCourse } from "../courses/course.model.js";
import { DatabaseService } from "../database/database.service.js";
import {
  MaterialModel,
  isBuiltin,
  type MaterialInput,
} from "./material.model.js";
// Isian opsional yang dikosongkan harus dibuang, bukan dibiarkan berisi nilai lama.
const OPTIONAL = [
  "link",
  "images",
  "sections",
  "files",
  "icon",
  "color",
  "en",
] as const;
@Injectable()
export class MaterialsService {
  constructor(@Inject(DatabaseService) private readonly db: DatabaseService) {}
  async list() {
    const materials = await this.db.use(MaterialModel);
    const items = await materials
      .find({}, { _id: 0, createdBy: 0 })
      .sort({ createdAt: 1 })
      .limit(500)
      .lean();
    return items.map((m) => (m.hidden ? { id: m.id, hidden: true } : m));
  }
  private async checkCourse(id: string) {
    const courses = await this.db.use(CourseModel);
    const course = await courses.findOne({ id }).lean();
    if (course ? course.hidden : !isBuiltinCourse(id))
      throw new BadRequestException("Course tidak ditemukan.");
  }
  async create(actor: Actor, data: MaterialInput) {
    await this.checkCourse(data.courseId);
    const item = { ...data, id: randomUUID(), createdAt: new Date() };
    const materials = await this.db.use(MaterialModel);
    await materials.create({ ...item, createdBy: actor.userId });
    return item;
  }
  async update(actor: Actor, id: string, data: MaterialInput) {
    // Panduan bawaan dipakai beberapa course, jadi course asalnya boleh sudah dihapus.
    if (!isBuiltin(id)) await this.checkCourse(data.courseId);
    const materials = await this.db.use(MaterialModel);
    const item = await materials
      .findOneAndUpdate(
        { id },
        {
          $set: data,
          $unset: {
            hidden: 1,
            ...Object.fromEntries(
              OPTIONAL.filter((key) => !data[key]).map((key) => [key, 1]),
            ),
          },
          $setOnInsert: { createdAt: new Date(), createdBy: actor.userId },
        },
        {
          upsert: isBuiltin(id),
          returnDocument: "after",
          projection: { _id: 0, createdBy: 0 },
        },
      )
      .lean();
    if (!item) throw new NotFoundException("Data tidak ditemukan");
    return item;
  }
  async remove(actor: Actor, id: string) {
    const materials = await this.db.use(MaterialModel);
    if (isBuiltin(id)) {
      await materials.updateOne(
        { id },
        {
          $set: { hidden: true },
          $setOnInsert: {
            courseId: "general",
            title: id,
            createdAt: new Date(),
            createdBy: actor.userId,
          },
        },
        { upsert: true },
      );
      return;
    }
    const { deletedCount } = await materials.deleteOne({ id });
    if (!deletedCount) throw new NotFoundException("Data tidak ditemukan");
  }
}
