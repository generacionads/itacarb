import { cn } from "@/lib/utils";
import { Interactive } from "@/components/blog/interactive";
import { EmbeddedFragment } from "@/components/blog/EmbeddedFragment";
import { cleanProse, parseContent } from "@/lib/wp-content";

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
  // Bloques nativos de WordPress (clases permitidas en lib/wp-content.ts)
  "[&_.has-text-align-center]:text-center [&_.has-text-align-right]:text-right [&_.has-text-align-left]:text-left",
  "[&_.aligncenter]:mx-auto [&_.aligncenter]:block [&_figure.aligncenter]:text-center",
  "sm:[&_.alignleft]:float-left sm:[&_.alignleft]:mr-6 sm:[&_.alignleft]:mb-4 sm:[&_.alignleft]:max-w-[50%]",
  "sm:[&_.alignright]:float-right sm:[&_.alignright]:ml-6 sm:[&_.alignright]:mb-4 sm:[&_.alignright]:max-w-[50%]",
  "[&_figcaption]:text-[14px] [&_figcaption]:text-brand-muted [&_figcaption]:mt-2 [&_figcaption]:text-center [&_figcaption]:leading-snug",
  "[&_.wp-block-table]:overflow-x-auto [&_.wp-block-table_table]:min-w-[36rem]",
  "[&_.wp-block-buttons]:flex [&_.wp-block-buttons]:flex-wrap [&_.wp-block-buttons]:gap-3 [&_.wp-block-buttons]:my-8",
  "[&_.wp-block-button__link]:inline-flex [&_.wp-block-button__link]:items-center [&_.wp-block-button__link]:bg-brand-accent [&_.wp-block-button__link]:text-background [&_.wp-block-button__link]:no-underline [&_.wp-block-button__link]:px-6 [&_.wp-block-button__link]:py-3 [&_.wp-block-button__link]:text-[18px] [&_.wp-block-button__link]:font-medium [&_.wp-block-button__link]:opacity-100 [&_.wp-block-button__link:hover]:bg-brand-accent-dark [&_.wp-block-button__link:hover]:opacity-100",
  "[&_.is-style-outline_.wp-block-button__link]:bg-transparent [&_.is-style-outline_.wp-block-button__link]:text-foreground [&_.is-style-outline_.wp-block-button__link]:border [&_.is-style-outline_.wp-block-button__link]:border-foreground [&_.is-style-outline_.wp-block-button__link:hover]:bg-foreground [&_.is-style-outline_.wp-block-button__link:hover]:text-background",
  "[&_.wp-block-columns]:grid [&_.wp-block-columns]:gap-6 [&_.wp-block-columns]:my-8 sm:[&_.wp-block-columns]:grid-flow-col sm:[&_.wp-block-columns]:auto-cols-fr",
  "[&_.wp-block-gallery]:grid [&_.wp-block-gallery]:grid-cols-2 [&_.wp-block-gallery]:gap-4 [&_.wp-block-gallery]:my-8 sm:[&_.wp-block-gallery]:grid-cols-3 [&_.wp-block-gallery_img]:my-0",
  "[&_iframe]:w-full [&_iframe]:aspect-video [&_iframe]:border-0 [&_.wp-block-embed]:my-8",
  "[&_details]:border [&_details]:border-brand-border [&_details]:bg-background [&_details]:my-3 [&_summary]:cursor-pointer [&_summary]:font-medium [&_summary]:px-4 [&_summary]:py-3 [&_details>:not(summary)]:px-4 [&_details>:not(summary)]:pb-3",
  "[&_mark]:bg-brand-accent/20 [&_mark]:px-1 [&_mark]:text-foreground",
);

/**
 * Contenido de un post de WordPress. Contrato para editores: docs/guia-estilos-blog.md
 *  - Prosa (bloques nativos): se pinta como HTML con los estilos de PROSE.
 *  - `[[interactivo:nombre]]`: componente React registrado.
 *  - `<div class="itc …">`: fragmento autónomo (HTML + CSS + JS) que conserva sus clases y scripts.
 * Interactivos y fragmentos quedan fuera del bloque de prosa para no heredar sus estilos.
 */
export function WpHtml({ html }: { html: string }) {
  return (
    <div>
      {parseContent(html).map((part, i) => {
        switch (part.kind) {
          case "marker":
            return <Interactive key={i} name={part.name} />;
          case "fragment":
            return <EmbeddedFragment key={i} html={part.html} scripts={part.scripts} />;
          default:
            return <div key={i} className={PROSE} dangerouslySetInnerHTML={{ __html: cleanProse(part.html) }} />;
        }
      })}
    </div>
  );
}
