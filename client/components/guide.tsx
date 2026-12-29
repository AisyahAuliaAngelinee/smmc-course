"use client";
import { useState } from "react";
import {
  ChevronDown,
  Download,
  ExternalLink,
  ImageIcon,
  Paperclip,
} from "lucide-react";
import { fileSize } from "./file-input";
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
  const [tab, setTab] = useState(0),
    [closed, setClosed] = useState(false),
    // Langkah yang dilipat, sebagai "tab-langkah".
    [folded, setFolded] = useState<string[]>([]);
  const { sections, content, link, guide, files = [], images = [] } = module;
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
      {images.length > 0 && (
        <div className="material-images">
          {images.map((src) => (
            <img
              className="step-image"
              key={src}
              src={src}
              alt={module.title}
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          ))}
        </div>
      )}
      {sections.length > 1 && (
        <div className="guide-tabs">
          {sections.map((s, i) => (
            <button
              key={i}
              aria-pressed={i === tab}
              aria-expanded={i === tab && !closed}
              // Klik tab yang sedang aktif untuk melipat atau membukanya.
              onClick={() => {
                setClosed(i === tab && !closed);
                setTab(i);
              }}
            >
              {s.label || `${tr("Bagian", "Part")} ${i + 1}`}
              <ChevronDown size={15} />
            </button>
          ))}
        </div>
      )}
      {steps.length > 0 && !closed && (
        <div className="steps">
          {steps.map(({ title, text, image }, i) => {
            const key = tab + "-" + i,
              open = !folded.includes(key),
              illustrated = image || guide?.illustrated;
            return (
              <div className="step" key={key}>
                <span>{i + 1}</span>
                <div>
                  <h4>
                    {text || illustrated ? (
                      <button
                        className="step-toggle"
                        aria-expanded={open}
                        onClick={() =>
                          setFolded(
                            open
                              ? [...folded, key]
                              : folded.filter((k) => k !== key),
                          )
                        }
                      >
                        {title}
                        <ChevronDown size={15} />
                      </button>
                    ) : (
                      title
                    )}
                  </h4>
                  <div hidden={!open}>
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
                      illustrated && (
                        <div className="step-image pending">
                          <ImageIcon size={22} />
                          {tr("Gambar menyusul", "Image coming soon")}
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {guide && content && <div className="info-box">{content}</div>}
      {(link || files.length > 0) && (
        <section className="attachments">
          <h4>{tr("Lampiran", "Attachments")}</h4>
          <ul className="file-list">
            {link && (
              <li>
                <ExternalLink size={15} />
                <a href={link} target="_blank" rel="noreferrer">
                  {link}
                </a>
              </li>
            )}
            {files.map((f) => (
              <li key={f.url}>
                <Paperclip size={15} />
                <a href={f.url} target="_blank" rel="noopener">
                  {f.name}
                </a>
                <small>{fileSize(f.size)}</small>
                <a
                  href={f.url}
                  download={f.name}
                  aria-label={`${tr("Unduh", "Download")} ${f.name}`}
                >
                  <Download size={15} />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
