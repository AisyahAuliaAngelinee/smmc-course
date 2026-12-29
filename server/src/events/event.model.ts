import { Schema, model } from "mongoose";
import { z } from "zod";
import { icons } from "../common/icons.js";
// Pengaman agar tamu tidak dapat menambah peserta tanpa batas.
export const MAX_ATTENDEES = 1000;
export const eventInput = z
  .object({
    title: z.string().trim().min(3).max(120),
    desc: z.string().trim().max(2000).default(""),
    icon: z.enum(icons).default("calendar"),
    color: z
      .string()
      .regex(/^#[0-9a-f]{6}$/i)
      .default("#1f7a63"),
    date: z.string(),
    time: z.string(),
    // Terjemahan Inggris; batasnya lebih longgar karena panjangnya bisa bertambah.
    en: z
      .object({
        title: z.string().trim().min(1).max(240),
        desc: z.string().trim().max(4000),
      })
      .strict()
      .optional(),
  })
  .strict();
export type EventInput = z.infer<typeof eventInput>;
export type Event = EventInput & {
  id: string;
  attendees: string[];
  createdBy: string;
};
const schema = new Schema<Event>(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    desc: { type: String, default: "" },
    icon: { type: String, enum: icons },
    color: String,
    date: { type: String, required: true },
    time: { type: String, required: true },
    en: Schema.Types.Mixed,
    attendees: { type: [String], default: [] },
    createdBy: { type: String, required: true },
  },
  { versionKey: false, id: false },
);
export const EventModel = model<Event>("Event", schema, "events");
