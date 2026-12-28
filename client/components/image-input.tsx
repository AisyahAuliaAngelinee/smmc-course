"use client";
import { useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { api } from "@/lib/api";
import { demo } from "@/lib/demo";
import { usePreferences } from "@/lib/preferences";
const TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const MAX_SIDE = 1600,
  MAX_BYTES = 2 * 1024 * 1024,
  // Batas file asli sebelum diperkecil.
  MAX_SOURCE = 25 * 1024 * 1024;
// Gambar diperkecil di browser agar cepat dimuat; GIF dikirim utuh supaya tetap bergerak.
async function shrink(file: File): Promise<Blob> {
  if (file.type === "image/gif") return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d")!;
  const encode = (type: string) =>
    new Promise<Blob | null>((done) => canvas.toBlob(done, type, 0.85));
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  let blob = await encode("image/webp");
  if (blob?.type !== "image/webp") {
    // Browser tanpa WebP memakai JPEG, jadi bagian transparan diberi latar putih.
    context.globalCompositeOperation = "destination-over";
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    blob = await encode("image/jpeg");
  }
  bitmap.close();
  if (!blob) throw Error("File gambar tidak dapat dibaca.");
  return blob;
}
const toDataUrl = (blob: Blob) =>
  new Promise<string>((done, fail) => {
    const reader = new FileReader();
    reader.onload = () => done(String(reader.result));
    reader.onerror = () => fail(Error("File gambar tidak dapat dibaca."));
    reader.readAsDataURL(blob);
  });
export default function ImageInput({
  label,
  value,
  onChange,
  onUploading,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  onUploading: (active: boolean) => void;
}) {
  const { tr, te } = usePreferences();
  const file = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false),
    [uploading, setUploading] = useState(false),
    [error, setError] = useState(""),
    // Alamat yang gagal dimuat, agar pratinjau dicoba lagi setelah tautan diganti.
    [broken, setBroken] = useState("");
  async function upload(picked?: File) {
    if (!picked || uploading) return;
    setError("");
    if (!TYPES.includes(picked.type)) {
      setError(te("File harus berupa gambar PNG, JPG, WebP, atau GIF."));
      return;
    }
    if (picked.size > MAX_SOURCE) {
      setError(te("Ukuran gambar terlalu besar."));
      return;
    }
    setUploading(true);
    onUploading(true);
    try {
      const blob = await shrink(picked).catch(() => {
        throw Error("File gambar tidak dapat dibaca.");
      });
      if (blob.size > MAX_BYTES) throw Error("Ukuran gambar terlalu besar.");
      onChange(
        demo ? await toDataUrl(blob) : (await api("POST", "/images", blob)).url,
      );
    } catch (e) {
      setError(te((e as Error).message));
    } finally {
      setUploading(false);
      onUploading(false);
    }
  }
  const url = value.trim();
  const showPreview =
    /^(https:\/\/|\/api\/images\/|\/assets\/|data:image\/)./.test(url);
  // Gambar yang diunggah tidak perlu menampilkan alamat internalnya.
  const uploaded = url.startsWith("/api/images/") || url.startsWith("data:");
  return (
    <div className="image-input">
      <span className="image-label">
        {tr("Gambar (opsional)", "Image (optional)")}
      </span>
      {showPreview && (
        <div className="image-preview">
          {broken === url ? (
            <p role="alert">
              {tr(
                "Gambar tidak dapat dimuat. Periksa tautannya.",
                "The image could not be loaded. Check the link.",
              )}
            </p>
          ) : (
            <img
              src={url}
              alt={tr("Pratinjau gambar", "Image preview")}
              referrerPolicy="no-referrer"
              onError={() => setBroken(url)}
            />
          )}
          <button
            type="button"
            className="icon-button"
            aria-label={`${tr("Hapus gambar", "Remove image")} ${label}`}
            onClick={() => {
              setBroken("");
              onChange("");
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}
      <button
        type="button"
        className={dragging ? "drop-zone dragging" : "drop-zone"}
        aria-label={`${tr("Unggah gambar", "Upload image")} ${label}`}
        disabled={uploading}
        onClick={() => file.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          upload(e.dataTransfer.files[0]);
        }}
      >
        <ImagePlus size={20} />
        <span>
          {uploading
            ? tr("Mengunggah…", "Uploading…")
            : showPreview
              ? tr(
                  "Tarik gambar lain ke sini atau klik untuk mengganti",
                  "Drop another image here or click to replace",
                )
              : tr(
                  "Tarik gambar ke sini atau klik untuk memilih",
                  "Drop an image here or click to choose",
                )}
        </span>
      </button>
      <input
        ref={file}
        type="file"
        hidden
        accept={TYPES.join(",")}
        onChange={(e) => {
          upload(e.target.files?.[0]);
          // Agar file yang sama dapat dipilih lagi.
          e.target.value = "";
        }}
      />
      {error && (
        <p role="alert" className="image-error">
          {error}
        </p>
      )}
      {!uploaded && (
        <label>
          {tr("atau tempel tautan gambar", "or paste an image link")}
          <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            pattern="\s*(https://.+|/assets/.+)"
            title={tr(
              "Awali dengan https:// atau /assets/",
              "Start with https:// or /assets/",
            )}
            maxLength={500}
            placeholder="https://"
          />
        </label>
      )}
    </div>
  );
}
