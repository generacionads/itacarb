/**
 * Inyecta datos estructurados (schema.org) como <script type="application/ld+json">.
 * Acepta un objeto o una lista de objetos. Los constructores de schema están en `@/lib/schema`.
 * Se escapa `<` para que un texto con "</script>" no pueda cerrar la etiqueta.
 */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
