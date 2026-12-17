"use client";

import { useEffect } from "react";
import { trackInteractive } from "@/lib/interactive-tracking";

/**
 * Mide los clics en enlaces `tel:` y `mailto:` de todo el sitio (footer, contenido
 * de los posts…) con un único listener delegado. Empuja `click_phone` / `click_email`
 * al dataLayer; `trackInteractive` ya exige consentimiento de cookies.
 */
export function ContactClickTracker() {
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      const target = e.target;
      if (!(target instanceof Element)) return;
      const link = target.closest("a[href]");
      if (!link) return;

      const href = link.getAttribute("href")?.trim() ?? "";
      const lower = href.toLowerCase();
      let event: "click_phone" | "click_email";
      if (lower.startsWith("tel:")) event = "click_phone";
      else if (lower.startsWith("mailto:")) event = "click_email";
      else return;

      trackInteractive(event, {
        link_url: href,
        link_text: link.textContent?.trim().slice(0, 100) ?? "",
        page_path: window.location.pathname,
      });
    }

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  return null;
}
