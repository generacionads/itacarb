# Guía de estilos del blog (posts desde WordPress)

Los posts se escriben en WordPress y los pinta la web (Next.js). **La web no usa el CSS de WordPress**: aplica sus propios estilos al HTML del post. Por eso un post "se ve bien en el editor" y puede verse roto en la web si usa algo que la web no conoce. Esta guía dice qué se puede usar.

Un post puede contener tres tipos de contenido:

| Tipo | Cómo se escribe en WP | Qué hace la web |
|---|---|---|
| **Prosa** | Bloques nativos (párrafo, título, lista, tabla, imagen…) | Les aplica los estilos de la web |
| **Interactivo registrado** | Un párrafo con `[[interactivo:nombre]]` | Pinta un componente React ya hecho |
| **Fragmento autónomo** | Un bloque "HTML personalizado" con `<div class="itc …">` | Conserva su HTML, CSS y JS y lo ejecuta |

Cualquier otro HTML pegado en un bloque "HTML personalizado" (sin la clase `itc`) se trata como prosa: **pierde sus clases y no ejecuta scripts**.

---

## 1. Prosa: bloques nativos soportados

| Bloque de WP | Soportado | Notas |
|---|---|---|
| Párrafo, Títulos H2/H3/H4 | Sí | El H1 es el título del post: no uses otro H1. Empieza en H2. |
| Lista (con viñetas / numerada) | Sí | |
| Cita | Sí | Borde terracota a la izquierda. |
| Tabla | Sí | En móvil hace scroll horizontal. Máximo 4–5 columnas. |
| Imagen | Sí | Rellena siempre el **texto alternativo**. Alineación centro/izquierda/derecha y pie de foto soportados (izquierda/derecha solo flotan en pantallas ≥640 px). |
| Galería | Sí | 2 columnas en móvil, 3 en escritorio. |
| Botones | Sí | Estilo relleno (terracota) y "Contorno". |
| Columnas | Sí | Se apilan en móvil. Los anchos personalizados se ignoran: las columnas son iguales. |
| Detalles (desplegable) | Sí | Sin JavaScript. No emite eventos de medición. |
| Insertar vídeo (YouTube/Vimeo) | Sí | Se adapta al ancho (16:9). |
| Separador, Código, Texto preformateado | Sí | |
| Alineación de texto (centro/derecha) | Sí | |
| FAQ de Rank Math | Sí | Se pinta como título H3 + respuesta. |

**No lo uses** (no tiene efecto o rompe el diseño):
- Colores de texto o de fondo, tamaños de fuente y espaciados de los ajustes de WP: usa los estilos de la web.
- Bloques de "Diseño" avanzados (Grupo con fondo, Cubierta, Fila/Pila con anchos fijos).
- Otros H1, texto en mayúsculas o negrita en lugar de títulos (rompe la jerarquía para SEO).
- Pegar HTML de otra web o de un editor externo en un bloque "HTML personalizado".

---

## 2. Interactivos registrados

Se insertan con un bloque **Párrafo** que contiene **solo** el marcador:

| Marcador | Qué muestra |
|---|---|
| `[[interactivo:quiz-modelo]]` | Test "¿Qué modelo de marketing necesitas?" |
| `[[interactivo:criterios-acordeon]]` | Los 6 criterios para elegir agencia, en acordeón |
| `[[interactivo:checklist-alertas]]` | Checklist de señales de alerta |
| `[[interactivo:calculadora-propuestas]]` | Calculadora de propuestas de agencias |

Sus textos están en el código: desde WP solo se insertan. Si el nombre está mal escrito, no aparece nada. Los componentes están en `src/components/blog/interactive/`.

---

## 3. Fragmentos autónomos (interactivos propios del post)

Para un interactivo que solo se usa en un post. Se pega en un bloque **HTML personalizado**.

### Contrato (si no se cumple, se verá roto)

1. **Un único contenedor raíz**: `<div class="itc itc-nombre"> … </div>`. La clase `itc` es la que activa el modo fragmento. Todo (HTML, `<style>`, `<script>`) va **dentro** de ese `div`.
2. **Todas las clases con prefijo `itc-`** y todos los selectores CSS colgando de `.itc` (`.itc-nombre .itc-boton {…}`). **Prohibido** estilar etiquetas sueltas (`h2 {…}`, `button {…}`, `body {…}`): afectarían a toda la web.
3. **CSS propio y completo**. La web resetea los estilos del navegador (Tailwind preflight): los títulos, listas (`ul`, `ol`), botones, enlaces e imágenes llegan **sin estilo por defecto**. Define márgenes, tamaños, viñetas, `cursor:pointer`, etc.
4. **JavaScript inline, sin dependencias**. No `<script src="…">` (se descartan), ni librerías, ni `document.write`. Se ejecuta una vez al cargar la página, con el HTML ya presente.
5. **Idempotente**: empieza con `if (root.dataset.init) return; root.dataset.init = '1';` y busca elementos **dentro de su raíz**, no en todo el documento.
6. **Responsive probado a 390 px** y sin scroll horizontal. Nada de `position: fixed` ni anchos fijos mayores que el contenedor.
7. **Accesible**: botones reales (`<button>`), foco visible, `aria-live` en resultados, contraste suficiente.
8. **Texto importante en el HTML**, no generado por JS: lo que está en el HTML lo ve Google. Lo que el JS construye, no.

### Colores y tipografía de la web (variables CSS disponibles)

Usa estas variables para que el fragmento combine con la web:

| Variable | Valor | Uso |
|---|---|---|
| `--color-brand-accent` | `#c8553d` | Terracota: botones, énfasis |
| `--color-brand-accent-dark` | `#a3422e` | Hover |
| `--color-brand-primary` | `#1a1a2e` | Azul oscuro |
| `--color-brand-light` | `#f5f3ef` | Fondos suaves |
| `--color-brand-muted` | `#6b6b7b` | Texto secundario |
| `--color-brand-border` | `#eae8e3` | Bordes |
| `--color-background` | `#f9f8f6` | Fondo de la web |
| `--color-foreground` | `#36383a` | Texto |

La tipografía se hereda con `font-family: inherit`. El diseño de la marca usa **esquinas rectas** (sin `border-radius`), un solo acento (terracota) y sin sombras. Los fragmentos nuevos deberían seguirlo.

### Medición (GA4 / GTM)

Para medir usa `window.itcTrack('itc_nombre_accion', { interactive: 'nombre' })`. Solo emite si el usuario aceptó las cookies. Eventos recomendados: `itc_<tipo>_start`, `itc_<tipo>_complete`, `itc_cta_click`, y `generate_lead` solo si se capta un email.

### Plantilla mínima

```html
<div class="itc itc-demo">
<style>
.itc-demo{margin:2rem 0;padding:1.5rem;background:var(--color-brand-light);border:1px solid var(--color-brand-border);color:var(--color-foreground);font-family:inherit;line-height:1.5}
.itc-demo .itc-demo-title{margin:0 0 1rem;font-size:1.5rem;font-weight:500}
.itc-demo .itc-demo-btn{padding:.75rem 1.25rem;border:0;background:var(--color-brand-accent);color:var(--color-background);font:inherit;font-weight:500;cursor:pointer}
.itc-demo .itc-demo-btn:hover{background:var(--color-brand-accent-dark)}
.itc-demo .itc-demo-btn:focus-visible{outline:2px solid var(--color-brand-accent);outline-offset:2px}
</style>
<p class="itc-demo-title">Título del interactivo</p>
<button type="button" class="itc-demo-btn">Pulsa</button>
<p class="itc-demo-out" aria-live="polite"></p>
<script>
(function(){
var root=document.querySelector('.itc-demo');
if(!root||root.dataset.init)return;root.dataset.init='1';
root.querySelector('.itc-demo-btn').addEventListener('click',function(){
root.querySelector('.itc-demo-out').textContent='¡Funciona!';
if(window.itcTrack)window.itcTrack('itc_demo_click',{interactive:'demo'});
});
})();
</script>
</div>
```

### Si generas el fragmento con una IA

Pásale este texto junto con lo que quieres:

> Genera un único bloque HTML autónomo para pegar en WordPress. Raíz `<div class="itc itc-NOMBRE">` con `<style>` y `<script>` dentro. Todas las clases con prefijo `itc-` y selectores CSS que cuelguen de `.itc-NOMBRE`; nunca estilos sobre etiquetas sueltas. Sin librerías ni `src` externos. Define todos los estilos (la web resetea listas, títulos y botones). Usa las variables CSS `--color-brand-accent`, `--color-brand-accent-dark`, `--color-brand-primary`, `--color-brand-light`, `--color-brand-muted`, `--color-brand-border`, `--color-background` y `--color-foreground`; esquinas rectas, sin sombras. JS en una función autoejecutada, idempotente (`dataset.init`), buscando solo dentro de la raíz. Responsive a 390 px sin scroll horizontal. Medición con `window.itcTrack(evento, params)` si existe. El texto importante debe estar en el HTML, no generado por JS.

---

## 4. Antes de publicar (checklist)

- [ ] Los títulos empiezan en H2 y siguen un orden lógico (H2 → H3).
- [ ] Todas las imágenes tienen texto alternativo.
- [ ] No hay colores, fondos ni tamaños de fuente puestos desde WP.
- [ ] Los bloques HTML personalizados son fragmentos `.itc` que cumplen el contrato.
- [ ] Tras publicar, espera ~1 minuto (caché) y revisa el post en la web **en móvil (390 px) y escritorio**.
- [ ] Prueba cada interactivo: pulsa, completa y repite.
- [ ] Clic derecho → "Ver código fuente": el texto importante aparece en el HTML.

## 5. Si algo se ve roto

| Síntoma | Causa probable |
|---|---|
| Texto sin formato, un SVG enorme o negro | HTML pegado sin la clase `itc` en la raíz, o sin su `<style>` dentro del `div` |
| El interactivo se ve pero no responde | `<script>` fuera del `div .itc`, con `src` externo, o con un error de JS (mira la consola del navegador) |
| Aparece `[[interactivo:…]]` como texto | El nombre está mal escrito, el marcador no está solo en su párrafo, o el código no está desplegado aún |
| Un fragmento cambia el aspecto de la web entera | Su CSS estila etiquetas sueltas o clases que no empiezan por `itc-` |

## Dónde está el código (para desarrollo)

- `src/lib/wp-content.ts`: separa el HTML del post en prosa, marcadores y fragmentos; define qué clases de WP se conservan.
- `src/components/ui/WpHtml.tsx`: estilos de la prosa y bloques nativos.
- `src/components/blog/EmbeddedFragment.tsx`: ejecuta los scripts de los fragmentos.
- `src/components/blog/interactive/`: interactivos registrados (`index.tsx` es el registro).
