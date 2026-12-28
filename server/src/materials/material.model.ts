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
export const materialInput = z
  .object({
    courseId: z.enum(courseIds),
    title: z.string().trim().min(3).max(120),
    content: z.string().trim().min(10).max(20000),
    link: z
      .url({ protocol: /^https?$/ })
      .max(500)
      .optional(),
  })
  .strict();
export type MaterialInput = z.infer<typeof materialInput>;
export type Material = MaterialInput & {
  id: string;
  createdAt: Date;
  createdBy: string;
};
const schema = new Schema<Material>(
  {
    id: { type: String, required: true },
    courseId: { type: String, enum: courseIds, required: true },
    title: { type: String, required: true },
    content: { type: String, required: true },
    link: String,
    createdAt: { type: Date, required: true },
    createdBy: { type: String, required: true },
  },
  { versionKey: false, id: false },
);
export const MaterialModel = model<Material>("Material", schema, "materials");
