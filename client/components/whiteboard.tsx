"use client";
import { Excalidraw } from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";
import { useEffect, useState } from "react";
import { usePreferences } from "@/lib/preferences";
export default function Whiteboard() {
  const { lang, theme } = usePreferences();
  const [initial, setInitial] = useState<any>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const value = localStorage.getItem("smmc-board");
      if (value) setInitial(JSON.parse(value));
    } catch {}
    setReady(true);
  }, []);
  return (
    <div className="whiteboard">
      {ready && (
        <Excalidraw
          initialData={initial}
          theme={theme}
          langCode={lang === "en" ? "en" : "id-ID"}
          onChange={(elements, appState, files) => {
            try {
              localStorage.setItem(
                "smmc-board",
                JSON.stringify({
                  elements,
                  appState: {
                    viewBackgroundColor: appState.viewBackgroundColor,
                  },
                  files,
                }),
              );
            } catch {}
          }}
        />
      )}
    </div>
  );
}
