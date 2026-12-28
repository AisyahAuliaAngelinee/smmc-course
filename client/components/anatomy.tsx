"use client";
import { useEffect, useRef, useState } from "react";
import { localizeAtlas } from "@/lib/anatomy/localize";
import { usePreferences } from "@/lib/preferences";
export default function Anatomy({ src }: { src: string }) {
  const { lang, theme } = usePreferences();
  const frame = useRef<HTMLIFrameElement>(null);
  const [loads, setLoads] = useState(0);
  useEffect(() => {
    if (frame.current) return localizeAtlas(frame.current, lang, theme);
  }, [lang, theme, loads]);
  return (
    <iframe
      ref={frame}
      className="anatomy-frame"
      src={src}
      title="Human Atlas 3D"
      allowFullScreen
      onLoad={() => setLoads((n) => n + 1)}
    />
  );
}
