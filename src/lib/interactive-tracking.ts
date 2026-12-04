/** Eventos `itc_*` de los interactivos del blog (solo cliente). */
import { getStoredConsent } from "@/components/ui/CookieConsent";

/**
 * Empuja un evento al dataLayer. Solo si el usuario aceptó cookies en el banner
 * (igual que `pushGenerateLead`): sin consentimiento no se emite nada.
 */
export function trackInteractive(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined" || getStoredConsent() !== "accepted") return;
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push({ event, ...params });
}
