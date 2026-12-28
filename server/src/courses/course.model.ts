import { Schema, model } from "mongoose";
import { z } from "zod";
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
// Sama dengan daftar ikon di client/components/course-form.tsx.
const icons = [
  "stethoscope",
  "heart",
  "clipboard",
  "brain",
  "card",
  "shirt",
  "news",
  "book",
  "price",
  "organization",
] as const;
export const courseInput = z
  .object({
    title: z.string().trim().min(2).max(60),
    category: z.string().trim().min(2).max(40),
    desc: z.string().trim().min(3).max(300),
    group: z.enum(groups),
    color: z.enum(colors),
    icon: z.enum(icons),
    lessons: z.number().int().min(1).max(200).optional(),
    duration: z.string().trim().min(1).max(40).optional(),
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
    lessons: Number,
    duration: String,
    hidden: Boolean,
    createdAt: { type: Date, required: true },
    createdBy: { type: String, required: true },
  },
  { versionKey: false, id: false },
);
schema.index({ id: 1 }, { unique: true });
export const CourseModel = model<Course>("Course", schema, "courses");
