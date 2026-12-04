"use client";

import { useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { trackInteractive } from "@/lib/interactive-tracking";
import { box, btnPrimary, eyebrow, focusRing, sub, title } from "./styles";

const SENALES = [
  "Te garantizaron posiciones o resultados concretos («primeros en Google en 30 días»).",
  "No tienes acceso de administrador a tus cuentas de anuncios, Analytics o Tag Manager.",
  "Los informes hablan de impresiones y alcance, pero no de leads ni de ventas.",
  "No sabes quién gestiona tu cuenta o cambia cada pocos meses.",
  "Nunca te han preguntado por tus márgenes, tu proceso comercial o la calidad de los leads.",
  "Firmaste una permanencia larga sin cláusula de salida clara.",
  "No sabes cuánto de lo que pagas es servicio y cuánto es inversión en anuncios.",
];

type Nivel = "ok" | "warn" | "bad";

function resultado(n: number): { nivel: Nivel; t: string; x: string } {
  if (n === 0) {
    return {
      nivel: "ok",
      t: "De momento, buena señal",
      x: "Si no reconoces ninguna, tu relación con la agencia parte de una base sana. Revisa igualmente que los resultados estén ligados a tu negocio.",
    };
  }
  if (n < 3) {
    return {
      nivel: "warn",
      t: `${n}${n === 1 ? " señal" : " señales"}: conviene vigilar`,
      x: "No es motivo para cambiar, pero sí para plantearlo en la próxima reunión y pedir explicaciones concretas.",
    };
  }
  return {
    nivel: "bad",
    t: `${n} señales: merece una segunda opinión`,
    x: "Con tres o más, es probable que estés perdiendo control, datos o presupuesto. Te revisamos la situación sin compromiso.",
  };
}

const NIVEL_BORDE: Record<Nivel, string> = {
  ok: "border-brand-muted",
  warn: "border-brand-accent",
  bad: "border-brand-accent-dark",
};
const NIVEL_BARRA: Record<Nivel, string> = {
  ok: "bg-brand-muted",
  warn: "bg-brand-accent",
  bad: "bg-brand-accent-dark",
};

export function ChecklistAlertas() {
  const [checked, setChecked] = useState<boolean[]>(() => SENALES.map(() => false));
  const alerted = useRef(false);
  const n = checked.filter(Boolean).length;
  const r = resultado(n);

  function toggle(i: number) {
    const next = checked.map((v, k) => (k === i ? !v : v));
    setChecked(next);
    const count = next.filter(Boolean).length;
    if (count >= 3 && !alerted.current) {
      alerted.current = true;
      trackInteractive("itc_checklist_alert", { interactive: "checklist_alertas", senales: count });
    }
  }

  return (
    <section className={box} aria-label="¿Tu agencia actual da estas señales?">
      <p className={eyebrow}>Autodiagnóstico</p>
      <h3 className={cn(title, "mb-2")}>¿Tu agencia actual da estas señales?</h3>
      <p className={sub}>Marca las que te resulten familiares.</p>

      <ul className="mb-4 grid list-none gap-2 p-0">
        {SENALES.map((s, i) => (
          <li key={s} className="m-0 p-0">
            <label
              className={cn(
                "flex cursor-pointer items-start gap-3 border bg-background px-4 py-3 transition-colors duration-150 hover:border-foreground",
                checked[i] ? "border-brand-accent-dark" : "border-brand-border",
              )}
            >
              <span className="relative mt-0.5 inline-flex h-5 w-5 shrink-0">
                <input
                  type="checkbox"
                  checked={checked[i]}
                  onChange={() => toggle(i)}
                  className={cn(
                    "peer h-5 w-5 appearance-none rounded-none border border-foreground bg-transparent checked:border-brand-accent-dark checked:bg-brand-accent-dark",
                    focusRing,
                  )}
                />
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 hidden text-background peer-checked:block"
                >
                  <path d="M5 10.5l3.2 3.2L15 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
                </svg>
              </span>
              <span>{s}</span>
            </label>
          </li>
        ))}
      </ul>

      <div className="mb-3 flex gap-1" aria-hidden="true">
        {SENALES.map((s, k) => (
          <span
            key={s}
            className={cn("h-2 flex-1 transition-colors duration-200", k < n ? NIVEL_BARRA[r.nivel] : "bg-brand-border")}
          />
        ))}
      </div>

      <div className={cn("border-l-4 bg-background px-5 py-4", NIVEL_BORDE[r.nivel])} aria-live="polite">
        <h4 className="mb-1 text-[18px] font-medium tracking-[-0.02em]">{r.t}</h4>
        <p>{r.x}</p>
        {n >= 3 && (
          <Link
            href="/contacto"
            className={cn(btnPrimary, "mt-4")}
            onClick={() => trackInteractive("itc_cta_click", { interactive: "checklist_alertas", senales: n })}
          >
            Quiero una segunda opinión
          </Link>
        )}
      </div>
    </section>
  );
}
