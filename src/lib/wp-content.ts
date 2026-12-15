/**
 * Procesado del HTML que llega de WordPress (`content.rendered`). Lógica pura, sin React.
 * Contrato completo para editores: docs/guia-estilos-blog.md
 */

export type ContentPart =
  | { kind: "prose"; html: string }
  /** `[[interactivo:nombre]]`: componente React registrado. */
  | { kind: "marker"; name: string }
  /** Bloque autónomo `<div class="itc …">` con su propio HTML, CSS y JS. */
  | { kind: "fragment"; html: string; scripts: string[] };

/** Clases de WordPress que se conservan en la prosa (WpHtml les da estilo). El resto se borra. */
const KEEP_CLASS =
  /^(has-text-align-(left|center|right)|align(left|center|right)|is-style-outline|columns-[2-4]|wp-block-(button|buttons|button__link|columns|column|gallery|table|embed|embed__wrapper))$/;

export function cleanProse(html: string): string {
  return html
    .replace(/\s+class="([^"]*)"/g, (_m, value: string) => {
      const kept = value.split(/\s+/).filter((c) => KEEP_CLASS.test(c));
      return kept.length ? ` class="${kept.join(" ")}"` : "";
    })
    .replace(/\s+id="[^"]*"/g, "");
}

// Inicio de un fragmento (div con la clase `itc`) o un marcador de interactivo.
const TOKEN_RE =
  /<div\b[^>]*\bclass="(?:[^"]*\s)?itc(?:\s[^"]*)?"[^>]*>|(?:<p[^>]*>\s*)?\[\[interactivo:([a-z0-9-]+)\]\](?:\s*<\/p>)?/gi;

// Para emparejar </div>: se saltan scripts, estilos y comentarios (un script puede construir "<div>" como texto).
const DIV_SCAN_RE = /<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<!--[\s\S]*?-->|<div\b|<\/div>/gi;

/** Índice justo después del `</div>` que cierra el div que empieza en `start`; -1 si no cierra. */
function findClosingDiv(html: string, start: number): number {
  DIV_SCAN_RE.lastIndex = start;
  let depth = 0;
  let m: RegExpExecArray | null;
  while ((m = DIV_SCAN_RE.exec(html))) {
    const t = m[0].toLowerCase();
    if (t.startsWith("<div")) depth++;
    else if (t === "</div>") {
      depth--;
      if (depth === 0) return DIV_SCAN_RE.lastIndex;
    }
  }
  return -1;
}

const SCRIPT_RE = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;

/**
 * Saca del fragmento los `<script>` ejecutables (inline, sin `src`, tipo JS). Se ejecutan en el cliente
 * tras montar: ni dangerouslySetInnerHTML ni el HTML del servidor al navegar entre páginas los ejecutan bien.
 * Los scripts externos (`src`) se descartan: el contrato es que el fragmento no depende de nada de fuera.
 */
export function extractScripts(html: string): { html: string; scripts: string[] } {
  const scripts: string[] = [];
  const stripped = html.replace(SCRIPT_RE, (match, attrs: string, code: string) => {
    if (/\bsrc\s*=/i.test(attrs)) return "";
    const type = /\btype\s*=\s*["']?([^"'\s>]+)/i.exec(attrs)?.[1]?.toLowerCase();
    if (type && !/^(text|application)\/(x-)?(javascript|ecmascript)$|^module$/.test(type)) return match;
    if (code.trim()) scripts.push(code);
    return "";
  });
  return { html: stripped, scripts };
}

export function parseContent(html: string): ContentPart[] {
  const parts: ContentPart[] = [];
  const pushProse = (chunk: string) => {
    if (chunk.trim()) parts.push({ kind: "prose", html: chunk });
  };

  let pos = 0;
  const re = new RegExp(TOKEN_RE.source, TOKEN_RE.flags);
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    if (m[1]) {
      pushProse(html.slice(pos, m.index));
      parts.push({ kind: "marker", name: m[1].toLowerCase() });
      pos = re.lastIndex;
    } else {
      const end = findClosingDiv(html, m.index);
      if (end < 0) continue; // sin cierre: se trata como prosa normal
      pushProse(html.slice(pos, m.index));
      const { html: markup, scripts } = extractScripts(html.slice(m.index, end));
      parts.push({ kind: "fragment", html: markup, scripts });
      pos = end;
      re.lastIndex = end;
    }
  }
  pushProse(html.slice(pos));
  return parts;
}
