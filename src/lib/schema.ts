/**
 * Constructores de datos estructurados (schema.org / JSON-LD). Lógica pura, sin React.
 * Se pintan con `<JsonLd />` (src/components/seo/JsonLd.tsx).
 */
import { cleanText } from "@/lib/html-text";

export const SITE_URL = "https://itacarb.es";

type Schema = Record<string, unknown>;

/** Ruta relativa ("/blog/x") o URL absoluta → URL absoluta. */
function abs(pathOrUrl: string): string {
  return new URL(pathOrUrl, SITE_URL).toString();
}

/** Ítacarb como organización y negocio local. Va en el layout, una vez por página. */
export function organizationSchema(): Schema {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${SITE_URL}/#organization`,
    name: "Ítacarb",
    url: SITE_URL,
    logo: abs("/logo.svg"),
    image: abs("/opengraph-image"),
    email: "hola@itacarb.es",
    telephone: "+34611681539",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Calle la Diligencia, 9, oficina 7",
      postalCode: "28809",
      addressCountry: "ES",
    },
    areaServed: { "@type": "Country", name: "España" },
    sameAs: [
      "https://es.linkedin.com/company/itacarb",
      "https://www.instagram.com/itaca.rb/",
      "https://www.youtube.com/@itacarb",
    ],
  };
}

export interface BreadcrumbItem {
  name: string;
  /** Ruta relativa o URL absoluta. */
  path: string;
}

export function breadcrumbSchema(items: BreadcrumbItem[]): Schema {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: abs(item.path),
    })),
  };
}

export interface ArticleSchemaInput {
  slug: string;
  title: string;
  description: string;
  imageUrl?: string | null;
  publishedAt: string;
  updatedAt: string;
}

export function articleSchema(a: ArticleSchemaInput): Schema {
  const url = abs(`/blog/${a.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.description,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    ...(a.imageUrl ? { image: [a.imageUrl] } : {}),
    datePublished: a.publishedAt,
    dateModified: a.updatedAt,
    inLanguage: "es",
    author: { "@id": `${SITE_URL}/#organization` },
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

export interface Faq {
  q: string;
  a: string;
}

/** FAQPage. Devuelve null si no hay preguntas válidas (no se debe emitir un FAQPage vacío). */
export function faqSchema(faqs: Faq[]): Schema | null {
  const items = faqs
    .map((f) => ({ q: cleanText(f.q), a: cleanText(f.a) }))
    .filter((f) => f.q && f.a);
  if (items.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

const RANK_MATH_FAQ_RE =
  /<h\d[^>]*class="[^"]*rank-math-question[^"]*"[^>]*>([\s\S]*?)<\/h\d>\s*<div[^>]*class="[^"]*rank-math-answer[^"]*"[^>]*>([\s\S]*?)<\/div>/gi;

/**
 * Saca las preguntas del bloque "FAQ de Rank Math" del HTML de un post
 * (`<h3 class="rank-math-question">` + `<div class="rank-math-answer">`).
 * Debe recibir el HTML crudo de WordPress, antes de `cleanProse`, que borra las clases.
 */
export function extractRankMathFaqs(html: string): Faq[] {
  return [...html.matchAll(RANK_MATH_FAQ_RE)].map((m) => ({ q: m[1], a: m[2] }));
}
