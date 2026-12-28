import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { randomBytes } from "node:crypto";
import type { Actor } from "../auth/auth.service.js";
import { DatabaseService } from "../database/database.service.js";
import {
  CourseModel,
  isBuiltinCourse,
  type CourseInput,
} from "./course.model.js";
// ID dipakai sebagai alamat halaman, misalnya /course/farmasi-1a2b3c.
const newId = (title: string) => {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return (slug || "course") + "-" + randomBytes(3).toString("hex");
};
@Injectable()
export class CoursesService {
  constructor(@Inject(DatabaseService) private readonly db: DatabaseService) {}
  async list() {
    const courses = await this.db.use(CourseModel);
    const items = await courses
      .find({}, { _id: 0, createdBy: 0 })
      .sort({ createdAt: 1 })
      .limit(200)
      .lean();
    return items.map((c) => (c.hidden ? { id: c.id, hidden: true } : c));
  }
  async create(actor: Actor, data: CourseInput) {
    const item = { ...data, id: newId(data.title), createdAt: new Date() };
    const courses = await this.db.use(CourseModel);
    await courses.create({ ...item, createdBy: actor.userId });
    return item;
  }
  async update(actor: Actor, id: string, data: CourseInput) {
    const courses = await this.db.use(CourseModel);
    const item = await courses
      .findOneAndUpdate(
        isBuiltinCourse(id) ? { id } : { id, hidden: { $ne: true } },
        {
          $set: data,
          $unset: {
            hidden: 1,
            ...(data.lessons ? {} : { lessons: 1 }),
            ...(data.duration ? {} : { duration: 1 }),
          },
          $setOnInsert: { createdAt: new Date(), createdBy: actor.userId },
        },
        {
          upsert: isBuiltinCourse(id),
          returnDocument: "after",
          projection: { _id: 0, createdBy: 0 },
        },
      )
      .lean();
    if (!item) throw new NotFoundException("Data tidak ditemukan");
    return item;
  }
  async remove(actor: Actor, id: string) {
    const courses = await this.db.use(CourseModel);
    const { matchedCount, upsertedCount } = await courses.updateOne(
      isBuiltinCourse(id) ? { id } : { id, hidden: { $ne: true } },
      {
        $set: { hidden: true },
        $setOnInsert: { createdAt: new Date(), createdBy: actor.userId },
      },
      { upsert: isBuiltinCourse(id) },
    );
    if (!matchedCount && !upsertedCount)
      throw new NotFoundException("Data tidak ditemukan");
  }
}
