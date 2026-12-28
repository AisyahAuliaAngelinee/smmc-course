import { Schema, model } from "mongoose";
import { z } from "zod";
const courseIds = [
  "trainee",
  "student",
  "gp",
  "specialist",
  "general",
  "sop",
  "uniforms",
  "pricing",
  "organization",
] as const;
const stepInput = z
  .object({
    title: z.string().trim().min(1).max(120),
    text: z.string().trim().max(2000),
    image: z
      .string()
      .max(500)
      .regex(/^(https:\/\/\S+|\/assets\/\S+|\/api\/images\/[\w-]+)$/)
      .optional(),
  })
  .strict();
const sectionInput = z
  .object({
    label: z.string().trim().max(60),
    steps: z.array(stepInput).min(1).max(30),
  })
  .strict();
const fileInput = z
  .object({
    name: z.string().trim().min(1).max(200),
    url: z.string().regex(/^\/api\/files\/[\w-]{1,60}$/),
    size: z.number().int().min(1),
  })
  .strict();
export const materialInput = z
  .object({
    courseId: z.enum(courseIds),
    title: z.string().trim().min(3).max(120),
    content: z.string().trim().max(20000),
    link: z
      .url({ protocol: /^https?$/ })
      .max(500)
      .optional(),
    sections: z.array(sectionInput).min(1).max(4).optional(),
    files: z.array(fileInput).min(1).max(10).optional(),
  })
  .strict()
  .refine((m) => m.sections || m.files || m.content.length >= 10);
// Modul bawaan ada di kode client; database hanya menyimpan perubahannya.
export const isBuiltin = (id: string) => /^builtin-[a-z0-9-]{1,120}$/.test(id);
export type MaterialInput = z.infer<typeof materialInput>;
export type Material = MaterialInput & {
  id: string;
  // Terjemahan Inggris modul bawaan yang belum diubah pengelola.
  en?: Pick<MaterialInput, "title" | "content" | "sections">;
  // Modul bawaan yang dihapus pengelola.
  hidden?: boolean;
  createdAt: Date;
  createdBy: string;
};
const section = new Schema(
  {
    label: { type: String, default: "" },
    steps: [
      new Schema(
        {
          title: { type: String, required: true },
          text: { type: String, default: "" },
          image: String,
        },
        { _id: false },
      ),
    ],
  },
  { _id: false },
);
const schema = new Schema<Material>(
  {
    id: { type: String, required: true },
    courseId: { type: String, enum: courseIds, required: true },
    title: { type: String, required: true },
    content: { type: String, default: "" },
    link: String,
    sections: { type: [section], default: undefined },
    files: {
      type: [
        new Schema({ name: String, url: String, size: Number }, { _id: false }),
      ],
      default: undefined,
    },
    en: Schema.Types.Mixed,
    hidden: Boolean,
    createdAt: { type: Date, required: true },
    createdBy: { type: String, required: true },
  },
  { versionKey: false, id: false },
);
// Dua pengelola yang mengubah modul bawaan bersamaan tidak membuat data ganda.
schema.index({ id: 1 }, { unique: true });
export const MaterialModel = model<Material>("Material", schema, "materials");
