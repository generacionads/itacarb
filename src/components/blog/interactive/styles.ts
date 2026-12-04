/** Clases compartidas por los interactivos del blog (tokens del tema, esquinas rectas). */

export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent";

/** Contenedor de cada interactivo. Va fuera del bloque de prosa de WpHtml. */
export const box =
  "my-10 border border-brand-border bg-brand-light p-5 text-[16px] font-normal leading-normal text-foreground sm:p-8";

export const eyebrow =
  "mb-1 text-[12px] font-medium uppercase tracking-[0.1em] text-brand-accent-dark";

export const title =
  "mb-4 text-[24px] font-medium leading-tight tracking-[-0.03em] text-foreground";

export const sub = "mb-5 text-brand-muted";

const btn = `inline-flex items-center justify-center px-5 py-3 text-[16px] font-medium tracking-[-0.01em] transition-colors duration-200 disabled:opacity-60 ${focusRing}`;

export const btnPrimary = `${btn} bg-brand-accent text-background hover:bg-brand-accent-dark`;

export const btnGhost = `${btn} border border-foreground bg-transparent text-foreground hover:bg-foreground hover:text-background`;
