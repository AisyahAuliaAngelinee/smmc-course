"use client";
import { useState } from "react";
// Foto dari Discord; inisial tampil bila foto tidak ada atau gagal dimuat.
export default function Avatar({
  name,
  src,
  small,
}: {
  name: string;
  src?: string;
  small?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={small ? "avatar small" : "avatar"}>
      {src && !failed ? (
        <img
          src={src}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : (
        name.slice(0, 2).toUpperCase()
      )}
    </span>
  );
}
