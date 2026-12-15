"use client";

import { useEffect, useRef } from "react";
import { trackInteractive } from "@/lib/interactive-tracking";

/**
 * Fragmento autónomo de un post de WordPress (`<div class="itc …">` con su HTML, CSS y JS).
 * El HTML se sirve desde el servidor (indexable); los scripts se ejecutan una vez al montar,
 * porque el navegador no ejecuta los que llegan por innerHTML. Contrato: docs/guia-estilos-blog.md
 */
export function EmbeddedFragment({ html, scripts }: { html: string; scripts: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const ran = useRef(false);

  useEffect(() => {
    const host = ref.current;
    if (!host || ran.current) return; // StrictMode monta dos veces en desarrollo
    ran.current = true;

    // Función que pueden usar los fragmentos para medir: respeta el consentimiento de cookies.
    window.itcTrack = trackInteractive;

    for (const code of scripts) {
      const el = document.createElement("script");
      el.text = code;
      host.appendChild(el);
    }
  }, [scripts]);

  return <div ref={ref} data-itc-embed dangerouslySetInnerHTML={{ __html: html }} />;
}
