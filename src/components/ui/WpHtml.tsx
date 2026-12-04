import { cn } from "@/lib/utils";
import { Interactive } from "@/components/blog/interactive";

const PROSE = cn(
  "text-foreground text-[20px] font-light leading-[1.75]",
  "[&_p]:mb-5 [&_p:last-child]:mb-0",
  "[&_h2]:text-[34px] [&_h2]:font-medium [&_h2]:tracking-[-0.03em] [&_h2]:leading-tight [&_h2]:mt-12 [&_h2]:mb-5 [&_h2]:text-foreground",
  "[&_h3]:text-[26px] [&_h3]:font-medium [&_h3]:tracking-[-0.02em] [&_h3]:leading-snug [&_h3]:mt-10 [&_h3]:mb-4 [&_h3]:text-foreground",
  "[&_h4]:text-[22px] [&_h4]:font-medium [&_h4]:tracking-[-0.01em] [&_h4]:mt-8 [&_h4]:mb-3 [&_h4]:text-foreground",
  "[&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-5 [&_ol]:space-y-2",
  "[&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-5 [&_ul]:space-y-2",
  "[&_li]:text-foreground [&_li]:leading-relaxed",
  "[&_strong]:font-semibold [&_strong]:text-foreground",
  "[&_em]:italic",
  "[&_a]:text-brand-accent [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:opacity-80",
  "[&_blockquote]:border-l-2 [&_blockquote]:border-brand-accent [&_blockquote]:pl-6 [&_blockquote]:italic [&_blockquote]:my-8 [&_blockquote]:text-brand-muted",
  "[&_code]:font-mono [&_code]:text-[0.875em] [&_code]:bg-brand-border [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded",
  "[&_pre]:bg-brand-border [&_pre]:rounded-[4px] [&_pre]:px-5 [&_pre]:py-4 [&_pre]:overflow-x-auto [&_pre]:mb-5",
  "[&_hr]:border-brand-border [&_hr]:my-8",
  "[&_img]:max-w-full [&_img]:my-6",
  "[&_table]:w-full [&_table]:my-8 [&_table]:text-[16px] [&_table]:border-collapse",
  "[&_th]:text-left [&_th]:font-medium [&_th]:text-foreground [&_th]:px-4 [&_th]:py-3 [&_th]:border-b-2 [&_th]:border-brand-accent [&_th]:bg-brand-light",
  "[&_td]:px-4 [&_td]:py-3 [&_td]:border-b [&_td]:border-brand-border [&_td]:text-foreground [&_td]:font-light [&_td]:align-top",
  "[&_tr:last-child_td]:border-b-0",
);

/** Marcador de un interactivo dentro del contenido de WordPress: `[[interactivo:quiz-modelo]]`. */
const MARKER_RE = /(?:<p[^>]*>\s*)?\[\[interactivo:([a-z0-9-]+)\]\](?:\s*<\/p>)?/gi;

function cleanProse(html: string): string {
  return html.replace(/\s+class="[^"]*"/g, "").replace(/\s+id="[^"]*"/g, "");
}

/**
 * Contenido de un post de WordPress. La prosa se pinta como HTML (sin clases ni ids);
 * cada marcador `[[interactivo:nombre]]` se sustituye por su componente React, que queda
 * fuera del bloque de prosa para no heredar sus estilos de párrafos, títulos y enlaces.
 */
export function WpHtml({ html }: { html: string }) {
  const parts = html.split(MARKER_RE);

  return (
    <div>
      {parts.map((part, i) => {
        // split con grupo de captura: los índices impares son los nombres de interactivo.
        if (i % 2 === 1) return <Interactive key={i} name={part.toLowerCase()} />;
        if (!part.trim()) return null;
        return <div key={i} className={PROSE} dangerouslySetInnerHTML={{ __html: cleanProse(part) }} />;
      })}
    </div>
  );
}
