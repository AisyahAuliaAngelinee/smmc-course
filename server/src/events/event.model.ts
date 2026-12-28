import { Schema, model } from "mongoose";
import { z } from "zod";
const types = ["Pelatihan", "Pendaftaran calon baru", "Ujian bersama"] as const;
export const eventInput = z
  .object({
    title: z.string().trim().min(3).max(120),
    type: z.enum(types),
    date: z.string(),
    time: z.string(),
    capacity: z.number().int().min(1).max(200),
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
    type: { type: String, enum: types, required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    capacity: { type: Number, required: true, min: 1, max: 200 },
    attendees: { type: [String], default: [] },
    createdBy: { type: String, required: true },
  },
  { versionKey: false, id: false },
);
export const EventModel = model<Event>("Event", schema, "events");
