import { Schema, model } from "mongoose";
import { z } from "zod";
// Pengaman agar tamu tidak dapat menambah peserta tanpa batas.
export const MAX_ATTENDEES = 1000;
export const eventInput = z
  .object({
    title: z.string().trim().min(3).max(120),
    desc: z.string().trim().max(2000).default(""),
    date: z.string(),
    time: z.string(),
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
    date: { type: String, required: true },
    time: { type: String, required: true },
    attendees: { type: [String], default: [] },
    createdBy: { type: String, required: true },
  },
  { versionKey: false, id: false },
);
export const EventModel = model<Event>("Event", schema, "events");
