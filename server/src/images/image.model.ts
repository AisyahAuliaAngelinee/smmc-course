import { Schema, model } from "mongoose";
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const MAX_FILE_BYTES = 4 * 1024 * 1024;
export type Image = {
  id: string;
  // Hanya lampiran yang memiliki nama file.
  name?: string;
  type: string;
  data: Buffer;
  createdAt: Date;
  createdBy: string;
};
const schema = new Schema<Image>(
  {
    id: { type: String, required: true },
    name: String,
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
// Sama dengan daftar di client/components/file-input.tsx.
const FILE_NAME = /\.(pdf|docx?|xlsx?|pptx?|txt|csv|zip|png|jpe?g|webp|gif)$/i;
export const isFileAllowed = (name: string) => FILE_NAME.test(name);
// Selain PDF, gambar, dan teks biasa, file selalu diunduh dan tidak dibuka browser.
export function fileType(data: Buffer, name: string) {
  if (data.toString("latin1", 0, 5) === "%PDF-") return "application/pdf";
  if (/\.(txt|csv)$/i.test(name)) return "text/plain; charset=utf-8";
  return imageType(data) || "application/octet-stream";
}
