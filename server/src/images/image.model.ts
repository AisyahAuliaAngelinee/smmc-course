import { Schema, model } from "mongoose";
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export type Image = {
  id: string;
  type: string;
  data: Buffer;
  createdAt: Date;
  createdBy: string;
};
const schema = new Schema<Image>(
  {
    id: { type: String, required: true },
    type: { type: String, required: true },
    data: { type: Buffer, required: true },
    createdAt: { type: Date, required: true },
    createdBy: { type: String, required: true },
  },
  { versionKey: false, id: false },
);
schema.index({ id: 1 }, { unique: true });
export const ImageModel = model<Image>("Image", schema, "images");
// Jenis ditentukan dari isi file, bukan dari header. SVG ditolak karena dapat memuat skrip.
export function imageType(data: Buffer) {
  const ascii = (from: number, to: number) => data.toString("latin1", from, to);
  if (ascii(0, 8) === "\x89PNG\r\n\x1a\n") return "image/png";
  if (ascii(0, 3) === "\xff\xd8\xff") return "image/jpeg";
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  if (/^GIF8[79]a$/.test(ascii(0, 6))) return "image/gif";
  return "";
}
