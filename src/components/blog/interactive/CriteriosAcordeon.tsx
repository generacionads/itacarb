"use client";

import { trackInteractive } from "@/lib/interactive-tracking";
import { focusRing } from "./styles";

const CRITERIOS = [
  {
    t: "Experiencia en tu sector",
    p: "Una agencia que ya conoce tu mercado entiende antes a tu cliente, tu ciclo de venta y qué mensajes funcionan. Te ahorras meses de aprendizaje pagados por ti.",
    ask: "«¿Con qué empresas parecidas a la mía habéis trabajado y qué conseguisteis?»",
    good: "Te habla de casos concretos, de los retos que tuvieron y de cómo los resolvieron.",
    bad: "«Trabajamos con todo tipo de sectores, el marketing es igual para todos».",
  },
  {
    t: "Casos con datos verificables",
    p: "Un logo en la web no demuestra nada. Lo que cuenta es qué situación había, qué se hizo y qué resultados medibles se lograron.",
    ask: "«¿Puedo hablar con algún cliente actual? ¿Qué métricas mejorasteis y en cuánto tiempo?»",
    good: "Cifras con contexto (punto de partida, inversión, plazo) y disposición a darte referencias.",
    bad: "Porcentajes espectaculares sin explicar de dónde salen, o «es confidencial» para todo.",
  },
  {
    t: "Quién trabajará realmente en tu cuenta",
    p: "Muchas veces quien vende no es quien ejecuta. La experiencia de la persona que gestionará tu cuenta día a día es lo que determina los resultados.",
    ask: "«¿Quién llevará mi cuenta, qué experiencia tiene y cuántas cuentas más gestiona?»",
    good: "Te presentan a esa persona antes de firmar y tienes un interlocutor fijo.",
    bad: "Respuestas vagas («el equipo») o rotación constante de responsables.",
  },
  {
    t: "Reporting orientado a negocio",
    p: "Impresiones, alcance o seguidores no pagan facturas. Un buen informe conecta la inversión con leads, ventas, coste por resultado y siguientes pasos.",
    ask: "«¿Puedo ver un ejemplo de informe? ¿Cada cuánto nos reunimos para revisarlo?»",
    good: "KPI ligados a tu objetivo, explicación de qué ha pasado y qué se hará el mes siguiente.",
    bad: "Capturas de paneles sin interpretar o informes que solo llegan si los pides.",
  },
  {
    t: "Cuentas y datos a tu nombre",
    p: "Las cuentas publicitarias, Analytics, Tag Manager, el dominio y la web deben ser tuyos. Si cambias de proveedor, el historial y los datos se quedan contigo.",
    ask: "«¿A nombre de quién se crean las cuentas? ¿Tendré acceso de administrador desde el primer día?»",
    good: "Todo a tu nombre, la agencia entra como usuario con permisos.",
    bad: "Cuentas en su gestor sin acceso para ti o «te las pasamos al terminar».",
  },
  {
    t: "Precio y permanencia claros",
    p: "Debes saber exactamente qué pagas por el servicio, qué es inversión en medios y qué ocurre si quieres terminar la relación.",
    ask: "«¿Qué incluye el fee? ¿Hay permanencia? ¿Cuál es el preaviso para cancelar?»",
    good: "Propuesta desglosada, inversión en medios separada y salida razonable.",
    bad: "Costes ocultos, comisiones poco claras o permanencias largas sin cláusula de salida.",
  },
];

const label =
  "mb-1 block text-[12px] font-medium uppercase tracking-[0.1em]";

/**
 * `<details>/<summary>` nativo: el texto va en el HTML servido (indexable) aunque
 * esté plegado, y funciona sin JavaScript. El JS solo mide las aperturas.
 */
export function CriteriosAcordeon() {
  return (
    <div className="my-10 flex flex-col gap-2.5 text-[16px] font-normal leading-normal text-foreground">
      {CRITERIOS.map((c, i) => (
        <details
          key={c.t}
          className="group border border-brand-border bg-background open:border-foreground"
          onToggle={(e) => {
            if (e.currentTarget.open) {
              trackInteractive("itc_accordion_open", {
                interactive: "criterios",
                criterio: `${i + 1}. ${c.t}`,
              });
            }
          }}
        >
          <summary
            className={`relative flex cursor-pointer list-none items-center py-4 pl-4 pr-14 text-[18px] font-medium tracking-[-0.01em] [&::-webkit-details-marker]:hidden ${focusRing} focus-visible:outline-offset-[-2px]`}
          >
            <span className="min-w-7 text-brand-accent-dark">{i + 1}.</span>
            {c.t}
            <span
              aria-hidden="true"
              className="absolute right-4 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center bg-brand-light text-[22px] leading-none text-brand-accent-dark group-open:hidden"
            >
              +
            </span>
            <span
              aria-hidden="true"
              className="absolute right-4 top-1/2 hidden h-7 w-7 -translate-y-1/2 items-center justify-center bg-brand-light text-[22px] leading-none text-brand-accent-dark group-open:flex"
            >
              −
            </span>
          </summary>
          <div className="px-4 pb-4">
            <p className="mb-3">{c.p}</p>
            <div className="mb-3 bg-brand-light px-4 py-3">
              <strong className={`${label} text-brand-muted`}>Qué preguntar</strong>
              {c.ask}
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="border-l-4 border-brand-primary bg-brand-light px-4 py-3 text-[15px]">
                <strong className={`${label} text-brand-primary`}>Buena señal</strong>
                {c.good}
              </div>
              <div className="border-l-4 border-brand-accent-dark bg-brand-light px-4 py-3 text-[15px]">
                <strong className={`${label} text-brand-accent-dark`}>Mala señal</strong>
                {c.bad}
              </div>
            </div>
          </div>
        </details>
      ))}
    </div>
  );
}
