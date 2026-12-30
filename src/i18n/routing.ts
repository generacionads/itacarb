import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["es", "en"],
  defaultLocale: "es",
  localePrefix: "as-needed",
  pathnames: {
    "/": "/",
    "/nosotros": { es: "/nosotros", en: "/about" },
    "/sectores": { es: "/sectores", en: "/sectors" },
    "/sectores/[slug]": { es: "/sectores/[slug]", en: "/sectors/[slug]" },
    "/servicio": { es: "/servicio", en: "/service" },
    "/servicio/consultoria": { es: "/servicio/consultoria", en: "/service/consulting" },
    "/servicio/ppc": { es: "/servicio/ppc", en: "/service/ppc" },
    "/proyectos": { es: "/proyectos", en: "/projects" },
    "/proyectos/[slug]": { es: "/proyectos/[slug]", en: "/projects/[slug]" },
    "/contacto": { es: "/contacto", en: "/contact" },
    "/aviso-legal": { es: "/aviso-legal", en: "/legal-notice" },
    "/politica-de-privacidad": { es: "/politica-de-privacidad", en: "/privacy-policy" },
    "/politica-de-cookies": { es: "/politica-de-cookies", en: "/cookie-policy" },
    // Blog content isn't translated yet (the CMS has no locale support),
    // so both locales share the same path.
    "/blog": "/blog",
    "/blog/[slug]": "/blog/[slug]",
    // Pre-auditoría lead magnet: Spanish-only copy (src/lib/pre-auditoria.ts),
    // so both locales share the same path and render the same content.
    "/pre-auditoria": "/pre-auditoria",
    "/gracias-pre-auditoria": "/gracias-pre-auditoria",
    // Recursos descargables: copy solo en español (src/lib/recursos.ts), ruta compartida.
    "/recursos": "/recursos",
    "/recursos/[slug]": "/recursos/[slug]",
    "/recursos/benchmark": "/recursos/benchmark",
    // Consulta gratis: copy solo en español (src/lib/consulta.ts).
    "/consulta-gratis": "/consulta-gratis",
  },
});
