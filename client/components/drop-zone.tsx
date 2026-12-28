"use client";
import { useRef, useState } from "react";
// Kotak unggah: tarik file ke sini atau klik untuk memilih.
export default function DropZone({
  label,
  text,
  icon,
  accept,
  multiple,
  disabled,
  onFiles,
}: {
  label: string;
  text: string;
  icon: React.ReactNode;
  accept: string;
  multiple?: boolean;
  disabled: boolean;
  onFiles: (files: File[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  return (
    <>
      <button
        type="button"
        className={dragging ? "drop-zone dragging" : "drop-zone"}
        aria-label={label}
        disabled={disabled}
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          onFiles([...e.dataTransfer.files]);
        }}
      >
        {icon}
        <span>{text}</span>
      </button>
      <input
        ref={input}
        type="file"
        hidden
        accept={accept}
        multiple={multiple}
        onChange={(e) => {
          onFiles([...(e.target.files || [])]);
          // Agar file yang sama dapat dipilih lagi.
          e.target.value = "";
        }}
      />
    </>
  );
}
