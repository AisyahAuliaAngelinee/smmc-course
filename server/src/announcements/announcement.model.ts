import { Schema, model } from "mongoose";
import { z } from "zod";
export const announcementInput = z
  .object({
    title: z.string().trim().min(3).max(120),
    content: z.string().trim().max(5000).default(""),
    // Terjemahan Inggris; batasnya lebih longgar karena panjangnya bisa bertambah.
    en: z
      .object({
        title: z.string().trim().min(1).max(240),
        content: z.string().trim().max(10000),
      })
      .strict()
      .optional(),
  })
  .strict();
export type AnnouncementInput = z.infer<typeof announcementInput>;
export type Announcement = AnnouncementInput & {
  id: string;
  createdAt: Date;
  createdBy: string;
};
const schema = new Schema<Announcement>(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    content: { type: String, default: "" },
    en: Schema.Types.Mixed,
    createdAt: { type: Date, required: true },
    createdBy: { type: String, required: true },
  },
  { versionKey: false, id: false },
);
export const AnnouncementModel = model<Announcement>(
  "Announcement",
  schema,
  "announcements",
);
