"use client";
import { useState } from "react";
import { Paperclip, X } from "lucide-react";
import { api } from "@/lib/api";
import type { MaterialFile } from "@/lib/content";
import { demo } from "@/lib/demo";
import { usePreferences } from "@/lib/preferences";
import DropZone from "./drop-zone";
// Sama dengan daftar di server/src/images/image.model.ts.
const EXTENSIONS =
  "pdf doc docx xls xlsx ppt pptx txt csv zip png jpg jpeg webp gif".split(" ");
const MAX_FILES = 10,
  MAX_BYTES = 4 * 1024 * 1024;
export const fileSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? Math.max(1, Math.round(bytes / 1024)) + " KB"
    : (bytes / 1024 / 1024).toFixed(1) + " MB";
export default function FileInput({
  files,
  onAdd,
  onRemove,
  onUploading,
}: {
  files: MaterialFile[];
  onAdd: (file: MaterialFile) => void;
  onRemove: (url: string) => void;
  onUploading: (active: boolean) => void;
}) {
  const { tr, te } = usePreferences();
  const [uploading, setUploading] = useState(""),
    [errors, setErrors] = useState<string[]>([]);
  async function upload(picked: File[]) {
    if (!picked.length || uploading) return;
    const failed: string[] = [];
    onUploading(true);
    let count = files.length;
    for (const file of picked) {
      setUploading(file.name);
      try {
        if (demo) throw Error("Unggah file tidak tersedia pada mode demo.");
        if (count >= MAX_FILES) throw Error("Maksimal 10 file per materi.");
        const extension = file.name.split(".").pop()?.toLowerCase() || "";
        if (!EXTENSIONS.includes(extension))
          throw Error("Jenis file tidak didukung.");
        if (file.size > MAX_BYTES)
          throw Error("Ukuran file melebihi batas 4 MB.");
        onAdd(
          await api(
            "POST",
            "/files?name=" + encodeURIComponent(file.name),
            new Blob([file], { type: "application/octet-stream" }),
          ),
        );
        count++;
      } catch (e) {
        failed.push(`${file.name}: ${te((e as Error).message)}`);
      }
    }
    setErrors(failed);
    setUploading("");
    onUploading(false);
  }
  return (
    <div className="image-input">
      <span className="image-label">
        {tr("File lampiran (opsional)", "Attached files (optional)")}
      </span>
      {files.length > 0 && (
        <ul className="file-list">
          {files.map((f) => (
            <li key={f.url}>
              <Paperclip size={15} />
              <a href={f.url} target="_blank" rel="noopener">
                {f.name}
              </a>
              <small>{fileSize(f.size)}</small>
              <button
                type="button"
                className="icon-button"
                aria-label={`${tr("Hapus file", "Remove file")} ${f.name}`}
                onClick={() => onRemove(f.url)}
              >
                <X size={15} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <DropZone
        label={tr("Unggah file lampiran", "Upload attached files")}
        text={
          uploading
            ? `${tr("Mengunggah", "Uploading")} ${uploading}…`
            : tr(
                "Tarik file ke sini atau klik untuk memilih. PDF, Office, TXT, CSV, ZIP, atau gambar, maks. 4 MB",
                "Drop files here or click to choose. PDF, Office, TXT, CSV, ZIP or images, up to 4 MB",
              )
        }
        icon={<Paperclip size={20} />}
        accept={EXTENSIONS.map((e) => "." + e).join(",")}
        multiple
        disabled={!!uploading}
        onFiles={upload}
      />
      {errors.map((e) => (
        <p role="alert" className="image-error" key={e}>
          {e}
        </p>
      ))}
    </div>
  );
}
