"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { pushGenerateLead, readTracking } from "@/lib/lead-tracking";
import { trackInteractive } from "@/lib/interactive-tracking";
import { EMAIL_RE } from "@/lib/pre-auditoria-validation";
import {
  CRITERIOS,
  NUM_AGENCIAS,
  puntuarAgencia,
  resumenComparativa,
  type CriterioKey,
} from "@/lib/calculadora-agencias";
import { box, btnPrimary, eyebrow, focusRing, sub, title } from "./styles";

type Scores = Record<CriterioKey, number>;

const emptyScores = (): Scores =>
  Object.fromEntries(CRITERIOS.map((c) => [c.k, 0])) as Scores;

export function CalculadoraPropuestas() {
  const uid = useId();
  const [names, setNames] = useState<string[]>(() =>
    Array.from({ length: NUM_AGENCIAS }, (_, i) => `Agencia ${String.fromCharCode(65 + i)}`),
  );
  const [scores, setScores] = useState<Scores[]>(() =>
    Array.from({ length: NUM_AGENCIAS }, emptyScores),
  );
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const started = useRef(false);
  const compared = useRef(false);
  const mountedAt = useRef(0);

  useEffect(() => {
    mountedAt.current = performance.now();
  }, []);

  const data = names.map((n, i) => puntuarAgencia(n, scores[i]));
  const { text: summary, winner } = resumenComparativa(data);

  function markStarted() {
    if (started.current) return;
    started.current = true;
    trackInteractive("itc_calculator_start", { interactive: "calculadora_propuestas" });
  }

  function setScore(agency: number, k: CriterioKey, v: number) {
    markStarted();
    const next = scores.map((s, i) => (i === agency ? { ...s, [k]: v } : s));
    setScores(next);
    const complete = next.filter((s) => CRITERIOS.every((c) => s[c.k] > 0)).length;
    if (complete >= 2 && !compared.current) {
      compared.current = true;
      trackInteractive("itc_calculator_complete", { interactive: "calculadora_propuestas" });
    }
  }

  function doPrint() {
    const html = document.documentElement;
    html.classList.add("itc-printing");
    const clean = () => {
      html.classList.remove("itc-printing");
      window.removeEventListener("afterprint", clean);
    };
    window.addEventListener("afterprint", clean);
    setTimeout(() => {
      window.print();
      setTimeout(clean, 1000);
    }, 50);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const emailInput = form.elements.namedItem("email") as HTMLInputElement;
    const privacy = form.elements.namedItem("privacy") as HTMLInputElement;
    const email = emailInput.value.trim();

    if (!EMAIL_RE.test(email)) {
      setMsg({ text: "Introduce un email válido.", ok: false });
      emailInput.focus();
      return;
    }
    if (!privacy.checked) {
      setMsg({ text: "Debes aceptar la política de privacidad.", ok: false });
      return;
    }
    if (data.every((x) => x.done === 0)) {
      setMsg({ text: "Puntúa al menos una agencia antes de descargar.", ok: false });
      return;
    }

    // timeStamp y performance.now() comparten origen: ms desde que el componente se montó.
    const fillMs = e.timeStamp - mountedAt.current;
    const tracking = readTracking();
    pushGenerateLead(tracking, {
      interactive: "calculadora_propuestas",
      lead_source: "calculadora_agencias",
    });

    // El lead se registra en nuestro endpoint; si falla, el usuario igualmente recibe su PDF.
    fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...tracking,
        email,
        consent: true,
        origen: "calculadora_agencias",
        agencias: data,
        resumen: summary,
        contacto_web: (form.elements.namedItem("contacto_web") as HTMLInputElement).value,
        fill_ms: fillMs,
      }),
    }).catch(() => {});

    setMsg({ text: "¡Listo! En la ventana de impresión elige «Guardar como PDF».", ok: true });
    doPrint();
  }

  return (
    <section className={box} aria-label="Calculadora para comparar propuestas de agencias">
      <p className={eyebrow}>Herramienta gratuita</p>
      <h3 className={cn(title, "mb-2")}>Compara hasta 3 propuestas de agencias</h3>
      <p className={sub}>
        Escribe el nombre de cada agencia y puntúa cada criterio del 1 (muy flojo) al 5 (excelente). La
        puntuación se calcula sobre 100 según el peso de cada criterio.
      </p>

      <div className="grid gap-4 min-[900px]:grid-cols-3">
        {data.map((d, a) => (
          <div
            key={a}
            className={cn("border bg-background p-4", winner === a ? "border-2 border-brand-accent" : "border-brand-border")}
          >
            {winner === a && (
              <span className="mb-2 inline-block bg-brand-accent px-2.5 py-0.5 text-[12px] font-medium uppercase tracking-[0.08em] text-background">
                Mejor puntuada
              </span>
            )}
            <input
              type="text"
              value={names[a]}
              maxLength={40}
              aria-label={`Nombre de la agencia ${a + 1}`}
              onChange={(e) => {
                markStarted();
                setNames(names.map((n, i) => (i === a ? e.target.value : n)));
              }}
              className={cn(
                "mb-3 w-full border-0 border-b-2 border-dashed border-brand-border bg-transparent py-1 text-[17px] font-medium text-foreground focus:border-brand-accent focus:outline-none",
              )}
            />
            {CRITERIOS.map((c) => (
              <fieldset key={c.k} className="m-0 mb-3 border-0 p-0">
                <legend className="mb-1 flex w-full justify-between gap-2 p-0 text-[14px] font-medium">
                  <span>{c.n}</span>
                  <small className="whitespace-nowrap font-normal text-brand-muted">peso {c.w}%</small>
                </legend>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((v) => (
                    <label key={v} className="relative m-0 flex-1">
                      <input
                        type="radio"
                        name={`${uid}-${a}-${c.k}`}
                        value={v}
                        checked={scores[a][c.k] === v}
                        onChange={() => setScore(a, c.k, v)}
                        className="peer sr-only"
                      />
                      <span className="block cursor-pointer border border-brand-border bg-background py-1.5 text-center text-[15px] font-medium text-brand-muted transition-colors hover:border-foreground peer-checked:border-foreground peer-checked:bg-foreground peer-checked:text-background peer-focus-visible:outline-2 peer-focus-visible:outline-offset-1 peer-focus-visible:outline-brand-accent">
                        {v}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
            <div className="mt-1 flex items-baseline justify-between border-t border-brand-border pt-3">
              <small className="text-brand-muted">
                {d.done}/{CRITERIOS.length} valorados
              </small>
              <span>
                <b className="text-[26px] font-medium text-foreground">{d.total}</b>{" "}
                <small className="text-brand-muted">/100</small>
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="my-5 border-l-4 border-brand-accent bg-background px-5 py-4" aria-live="polite">
        <p>{summary}</p>
      </div>

      <form
        noValidate
        onSubmit={handleSubmit}
        className="border border-brand-border bg-background p-5"
      >
        {/* Honeypot: fuera de pantalla y fuera del orden de tabulación */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            No rellenar
            <input type="text" name="contacto_web" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        <h4 className="mb-1 text-[18px] font-medium tracking-[-0.02em]">Descarga la comparativa en PDF</h4>
        <p className="mb-3 text-[15px] text-brand-muted">
          Te la guardas para revisarla con tu equipo y, si quieres, te enviamos nuestra checklist completa para
          la primera reunión con una agencia.
        </p>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <label htmlFor={`${uid}-email`} className="sr-only">
            Email
          </label>
          <input
            id={`${uid}-email`}
            className={cn(
              "w-full border border-brand-border bg-background px-4 py-3 text-foreground placeholder:text-brand-muted focus:border-foreground focus:outline-none",
            )}
            type="email"
            name="email"
            placeholder="tu@empresa.com"
            autoComplete="email"
            required
          />
          <button type="submit" className={cn(btnPrimary, "shrink-0")}>
            Descargar PDF
          </button>
        </div>
        <label className="mt-3 flex items-start gap-2.5 text-[14px] text-brand-muted">
          <span className="relative mt-0.5 inline-flex h-5 w-5 shrink-0">
            <input
              type="checkbox"
              name="privacy"
              required
              className={cn(
                "peer h-5 w-5 appearance-none rounded-none border border-foreground bg-transparent checked:border-brand-accent checked:bg-brand-accent",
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
          <span>
            Acepto la{" "}
            <Link
              href="/politica-de-privacidad"
              target="_blank"
              rel="noopener"
              className="text-foreground underline underline-offset-2 hover:text-brand-accent-dark"
            >
              política de privacidad
            </Link>{" "}
            y recibir comunicaciones de Ítaca RB. Puedes darte de baja cuando quieras.
          </span>
        </label>
        <p
          role="status"
          className={cn(
            "mt-3 min-h-5 text-[14px]",
            msg?.ok ? "text-foreground" : "font-medium text-brand-accent-dark",
          )}
        >
          {msg?.text}
        </p>
      </form>

      {/* Solo visible al imprimir (ver globals.css, clase html.itc-printing) */}
      <div className="itc-calc-print" aria-hidden="true">
        <h2>Comparativa de propuestas de marketing</h2>
        <p>
          Generada el {new Date().toLocaleDateString("es-ES")} · Puntuación de 1 a 5 por criterio, total
          ponderado sobre 100.
        </p>
        <table>
          <thead>
            <tr>
              <th>Criterio</th>
              {data.map((d, i) => (
                <th key={i}>{d.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CRITERIOS.map((c) => (
              <tr key={c.k}>
                <td>
                  {c.n} ({c.w}%)
                </td>
                {data.map((d, i) => (
                  <td key={i}>{d.scores[c.k] || "–"}</td>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td>Total /100</td>
              {data.map((d, i) => (
                <td key={i}>{d.total}</td>
              ))}
            </tr>
          </tfoot>
        </table>
        <p style={{ marginTop: 16 }}>{summary}</p>
        <p>Ítaca RB · itacarb.es</p>
      </div>
    </section>
  );
}
