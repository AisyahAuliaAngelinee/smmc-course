import { Schema, model } from "mongoose";
import { z } from "zod";
import { icons } from "../common/icons.js";
const imageUrl = z
  .string()
  .max(500)
  .regex(/^(https:\/\/\S+|\/assets\/\S+|\/api\/images\/[\w-]+)$/);
// Terjemahan Inggris memakai batas dua kali lipat karena panjangnya bisa bertambah.
const sectionsInput = (scale = 1) =>
  z
    .array(
      z
        .object({
          label: z
            .string()
            .trim()
            .max(60 * scale),
          steps: z
            .array(
              z
                .object({
                  title: z
                    .string()
                    .trim()
                    .min(1)
                    .max(120 * scale),
                  text: z
                    .string()
                    .trim()
                    .max(2000 * scale),
                  image: imageUrl.optional(),
                })
                .strict(),
            )
            .min(1)
            .max(30),
        })
        .strict(),
    )
    .min(1)
    .max(4);
const fileInput = z
  .object({
    name: z.string().trim().min(1).max(200),
    url: z.string().regex(/^\/api\/files\/[\w-]{1,60}$/),
    size: z.number().int().min(1),
  })
  .strict();
export const materialInput = z
  .object({
    courseId: z.string().regex(/^[a-z0-9-]{1,80}$/),
    title: z.string().trim().min(3).max(120),
    content: z.string().trim().max(20000).default(""),
    link: z
      .url({ protocol: /^https?$/ })
      .max(500)
      .optional(),
    images: z.array(imageUrl).min(1).max(10).optional(),
    sections: sectionsInput().optional(),
    files: z.array(fileInput).min(1).max(10).optional(),
    // Tanpa ikon dan warna, kartu mengikuti panduan atau course-nya.
    icon: z.enum(icons).optional(),
    color: z
      .string()
      .regex(/^#[0-9a-f]{6}$/i)
      .optional(),
    en: z
      .object({
        title: z.string().trim().min(1).max(240),
        content: z.string().trim().max(40000),
        sections: sectionsInput(2).optional(),
      })
      .strict()
      .optional(),
  })
  .strict();
// Modul bawaan ada di kode client; database hanya menyimpan perubahannya.
export const isBuiltin = (id: string) => /^builtin-[a-z0-9-]{1,120}$/.test(id);
export type MaterialInput = z.infer<typeof materialInput>;
export type Material = MaterialInput & {
  id: string;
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
    courseId: { type: String, required: true },
    title: { type: String, required: true },
    content: { type: String, default: "" },
    link: String,
    images: { type: [String], default: undefined },
    sections: { type: [section], default: undefined },
    files: {
      type: [
        new Schema({ name: String, url: String, size: Number }, { _id: false }),
      ],
      default: undefined,
    },
    icon: { type: String, enum: icons },
    color: String,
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
