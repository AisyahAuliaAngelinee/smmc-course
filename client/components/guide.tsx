"use client";
import { useState } from "react";
import { ImageIcon } from "lucide-react";
import type { Guide as GuideContent } from "@/lib/content";
import { usePreferences } from "@/lib/preferences";
// Kata "Expired" ditandai merah agar kartu kedaluwarsa mudah dikenali.
const highlightExpired = (text: string) =>
  text.split(/(Expired)/).map((part, i) =>
    part === "Expired" ? (
      <strong className="expired" key={i}>
        {part}
      </strong>
    ) : (
      part
    ),
  );
export default function Guide({ guide }: { guide: GuideContent }) {
  const { tr, tx } = usePreferences();
  const [second, setSecond] = useState(false);
  const { alternative, stepsLabel } = guide;
  const steps = second && alternative ? alternative.steps : guide.steps;
  return (
    <>
      <p className="modal-intro">
        {tr(
          "Panduan operasional SMMC · Simulasi GTA RP",
          "SMMC operating guide · GTA RP simulation",
        )}
      </p>
      {alternative && stepsLabel && (
        <div className="guide-tabs">
          <button aria-pressed={!second} onClick={() => setSecond(false)}>
            {tx(stepsLabel)}
          </button>
          <button aria-pressed={second} onClick={() => setSecond(true)}>
            {tx(alternative.label)}
          </button>
        </div>
      )}
      <div className="steps">
        {steps.map(([title, text, image], i) => (
          <div className="step" key={title.id}>
            <span>{i + 1}</span>
            <div>
              <h4>{tx(title)}</h4>
              <p>{highlightExpired(tx(text))}</p>
              {image ? (
                <img
                  className="step-image"
                  src={image}
                  alt={tx(title)}
                  loading="lazy"
                />
              ) : (
                guide.illustrated && (
                  <div className="step-image pending">
                    <ImageIcon size={22} />
                    {tr("Gambar menyusul", "Image coming soon")}
                  </div>
                )
              )}
            </div>
          </div>
        ))}
      </div>
      {guide.extra && <div className="info-box">{tx(guide.extra)}</div>}
    </>
  );
}
