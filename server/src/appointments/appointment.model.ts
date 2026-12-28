import { Schema, model } from "mongoose";
import { z } from "zod";
const types = [
  "Pembelajaran",
  "Ujian kenaikan jabatan",
  "Konsultasi materi",
] as const;
const mentors = ["Tim FTO", "Tim Diklat", "Direksi"] as const;
export const decisions = ["Disetujui", "Ditolak", "Dibatalkan"] as const;
export const appointmentInput = z
  .object({
    title: z.string().trim().min(3).max(120),
    type: z.enum(types),
    mentor: z.enum(mentors),
    date: z.string(),
    time: z.string(),
    name: z.string().trim().min(2).max(80).optional(),
  })
  .strict();
// Pengelola dapat mengoreksi seluruh isi appointment, termasuk statusnya.
export const appointmentEdit = appointmentInput
  .extend({
    name: z.string().trim().min(2).max(100),
    status: z.enum(["Menunggu", ...decisions]),
  })
  .strict();
export type AppointmentEdit = z.infer<typeof appointmentEdit>;
export const statusInput = z.object({ status: z.enum(decisions) }).strict();
export type AppointmentInput = z.infer<typeof appointmentInput>;
export type Decision = (typeof decisions)[number];
export type Appointment = Omit<AppointmentInput, "name"> & {
  id: string;
  userId: string;
  name: string;
  status: "Menunggu" | Decision;
  active: boolean;
  createdAt: Date;
  updatedAt?: Date;
  reviewedBy?: string;
};
const schema = new Schema<Appointment>(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    type: { type: String, enum: types, required: true },
    mentor: { type: String, enum: mentors, required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    userId: { type: String, required: true },
    name: { type: String, required: true },
    status: { type: String, enum: ["Menunggu", ...decisions], required: true },
    active: { type: Boolean, required: true },
    createdAt: { type: Date, required: true },
    updatedAt: Date,
    reviewedBy: String,
  },
  { versionKey: false, id: false },
);
// Satu slot aktif per mentor, tanggal, dan jam.
schema.index(
  { mentor: 1, date: 1, time: 1 },
  { unique: true, partialFilterExpression: { active: true } },
);
export const AppointmentModel = model<Appointment>(
  "Appointment",
  schema,
  "appointments",
);
