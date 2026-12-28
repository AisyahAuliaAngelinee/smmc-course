"use client";
import { useState } from "react";
import { ExternalLink, ImageIcon } from "lucide-react";
import { hasContent, type Module } from "@/lib/modules";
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
export default function Guide({ module }: { module: Module }) {
  const { tr } = usePreferences();
  const [tab, setTab] = useState(0);
  const { sections, content, link, guide } = module;
  const steps = (sections[tab] || sections[0])?.steps || [];
  return (
    <>
      {guide && (
        <p className="modal-intro">
          {tr(
            "Panduan operasional SMMC · Simulasi GTA RP",
            "SMMC operating guide · GTA RP simulation",
          )}
        </p>
      )}
      {!hasContent(module) && (
        <p className="modal-intro">
          {tr(
            "Materi ini masih dalam tahap penyusunan Diklat.",
            "Diklat is still preparing this material.",
          )}
        </p>
      )}
      {!guide && content && <p className="material-content">{content}</p>}
      {sections.length > 1 && (
        <div className="guide-tabs">
          {sections.map((s, i) => (
            <button key={i} aria-pressed={i === tab} onClick={() => setTab(i)}>
              {s.label || `${tr("Bagian", "Part")} ${i + 1}`}
            </button>
          ))}
        </div>
      )}
      {steps.length > 0 && (
        <div className="steps">
          {steps.map(({ title, text, image }, i) => (
            <div className="step" key={tab + "-" + i}>
              <span>{i + 1}</span>
              <div>
                <h4>{title}</h4>
                <p>{highlightExpired(text)}</p>
                {image ? (
                  <img
                    className="step-image"
                    src={image}
                    alt={title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  guide?.illustrated && (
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
      )}
      {guide && content && <div className="info-box">{content}</div>}
      {link && (
        <a className="button" href={link} target="_blank" rel="noreferrer">
          {tr("Buka lampiran", "Open attachment")} <ExternalLink size={16} />
        </a>
      )}
    </>
  );
}
