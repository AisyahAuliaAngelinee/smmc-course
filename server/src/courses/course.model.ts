import { Schema, model } from "mongoose";
import { z } from "zod";
import { icons } from "../common/icons.js";
// Course bawaan ada di kode client; database hanya menyimpan perubahannya.
const builtinIds = [
  "trainee",
  "student",
  "gp",
  "specialist",
  "general",
  "sop",
  "uniforms",
  "pricing",
  "organization",
];
export const isBuiltinCourse = (id: string) => builtinIds.includes(id);
const groups = ["levels", "topics"] as const;
const colors = ["mint", "blue", "peach", "lavender"] as const;
export const courseInput = z
  .object({
    title: z.string().trim().min(2).max(60),
    category: z.string().trim().min(2).max(40),
    desc: z.string().trim().max(300).default(""),
    group: z.enum(groups),
    color: z.enum(colors),
    icon: z.enum(icons),
    // Terjemahan Inggris; batasnya lebih longgar karena panjangnya bisa bertambah.
    en: z
      .object({
        title: z.string().trim().min(1).max(120),
        category: z.string().trim().min(1).max(80),
        desc: z.string().trim().max(600),
      })
      .strict()
      .optional(),
  })
  .strict();
export type CourseInput = z.infer<typeof courseInput>;
export type Course = CourseInput & {
  id: string;
  // Course yang dihapus disembunyikan bersama materinya, tidak dibuang.
  hidden?: boolean;
  createdAt: Date;
  createdBy: string;
};
const schema = new Schema<Course>(
  {
    id: { type: String, required: true },
    title: String,
    category: String,
    desc: String,
    group: { type: String, enum: groups },
    color: { type: String, enum: colors },
    icon: { type: String, enum: icons },
    en: Schema.Types.Mixed,
    hidden: Boolean,
    createdAt: { type: Date, required: true },
    createdBy: { type: String, required: true },
  },
  { versionKey: false, id: false },
);
schema.index({ id: 1 }, { unique: true });
export const CourseModel = model<Course>("Course", schema, "courses");
