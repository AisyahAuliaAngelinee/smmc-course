"use client";
import { useState } from "react";
import { ImageIcon } from "lucide-react";
import type { Guide as GuideContent } from "@/lib/content";
import { usePreferences } from "@/lib/preferences";
export default function Guide({ guide }: { guide: GuideContent }) {
  const { tr, tx } = usePreferences();
  const [updating, setUpdating] = useState(false);
  const steps = (updating && guide.updateSteps) || guide.steps;
  return (
    <>
      <p className="modal-intro">
        {tr(
          "Panduan operasional SMMC · Simulasi GTA RP",
          "SMMC operating guide · GTA RP simulation",
        )}
      </p>
      {guide.updateSteps && (
        <div className="guide-tabs">
          <button aria-pressed={!updating} onClick={() => setUpdating(false)}>
            {tr("Buat baru", "Create new")}
          </button>
          <button aria-pressed={updating} onClick={() => setUpdating(true)}>
            {tr("Update kartu", "Update card")}
          </button>
        </div>
      )}
      <div className="steps">
        {steps.map(([title, text, image], i) => (
          <div className="step" key={title.id}>
            <span>{i + 1}</span>
            <div>
              <h4>{tx(title)}</h4>
              <p>{tx(text)}</p>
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
