"use client";

import { useState } from "react";
import { CANAL_LABELS, DATA, SECTORS, type Canal, type Sector } from "@/lib/benchmark";
import { cn } from "@/lib/utils";
import { focusRing } from "@/components/blog/interactive/styles";

const METRICS = [
  { key: "cpl", label: "CPL — Coste por lead", short: "Mi CPL (€)", unit: "€", placeholder: "Ej: 18", higherIsBetter: false },
  { key: "cpa", label: "CPA — Coste por conversión", short: "Mi CPA (€)", unit: "€", placeholder: "Ej: 45", higherIsBetter: false },
  { key: "ctr", label: "CTR — Tasa de clics", short: "Mi CTR (%)", unit: "%", placeholder: "Ej: 2,4", higherIsBetter: true },
  { key: "cpm", label: "CPM — Coste por 1.000 impresiones", short: "Mi CPM (€)", unit: "€", placeholder: "Ej: 8", higherIsBetter: false },
  { key: "roas", label: "ROAS — Retorno de la inversión publicitaria", short: "Mi ROAS (×)", unit: "×", placeholder: "Ej: 4,2", higherIsBetter: true },
] as const;

type Metric = (typeof METRICS)[number];
type MetricKey = Metric["key"];

const field = `w-full border border-brand-border bg-background px-3 py-3 text-[16px] ${focusRing}`;

function fmt(n: number) {
  return n.toLocaleString("es-ES", { maximumFractionDigits: 2 });
}

function BenchCard({ metric, range, value }: { metric: Metric; range: [number, number]; value: string }) {
  const [low, high] = range;
  const val = parseFloat(value);
  const hasValue = !Number.isNaN(val);

  // Escala de la barra: la franja sombreada (rango) y la marca usan la misma.
  const min = low * 0.4;
  const max = high * 1.8;
  const position = (n: number) => Math.min(Math.max(((n - min) / (max - min)) * 100, 0), 100);

  let verdict: { text: string; className: string } | null = null;
  if (hasValue) {
    if (val >= low && val <= high) {
      verdict = { text: "En línea con el mercado", className: "bg-brand-border text-foreground" };
    } else if (val > high === metric.higherIsBetter) {
      verdict = { text: "Mejor que el mercado", className: "bg-foreground text-background" };
    } else {
      verdict = {
        text: val > high ? "Por encima del mercado" : "Por debajo del mercado",
        className: "bg-brand-accent-dark text-background",
      };
    }
  }

  return (
    <div className="flex flex-col gap-3 border border-brand-border p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-[14px] font-medium">{metric.label}</h3>
        {verdict && <span className={cn("px-2 py-1 text-[12px] font-medium", verdict.className)}>{verdict.text}</span>}
      </div>
      <p className="text-[22px] font-medium tracking-[-0.02em]">
        {fmt(low)} – {fmt(high)} {metric.unit}
      </p>
      <div aria-hidden="true" className="relative h-2 bg-brand-border">
        <div
          className="absolute inset-y-0 bg-placeholder"
          style={{ left: `${position(low)}%`, width: `${position(high) - position(low)}%` }}
        />
        {hasValue && (
          <div
            className="absolute -inset-y-1 w-1 -translate-x-1/2 bg-brand-accent"
            style={{ left: `${position(val)}%` }}
          />
        )}
      </div>
      {hasValue && (
        <p className="text-[14px] text-brand-muted">
          Tu valor: <strong className="font-medium text-foreground">{fmt(val)} {metric.unit}</strong>
        </p>
      )}
    </div>
  );
}

export function Benchmark() {
  const [sector, setSector] = useState<Sector>(SECTORS[0]);
  const [canal, setCanal] = useState<Canal>("google");
  const [values, setValues] = useState<Record<MetricKey, string>>({ cpl: "", cpa: "", ctr: "", cpm: "", roas: "" });

  // LinkedIn Ads no tiene referencia de ROAS.
  const metrics = METRICS.filter((m) => canal !== "linkedin" || m.key !== "roas");
  const bench = DATA[sector][canal];

  return (
    <div className="flex flex-col gap-10">
      <div className="grid gap-6 sm:grid-cols-2">
        <label className="flex flex-col gap-2 text-[14px] font-medium">
          Sector
          <select value={sector} onChange={(e) => setSector(e.target.value as Sector)} className={field}>
            {SECTORS.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <fieldset>
          <legend className="mb-2 text-[14px] font-medium">Canal</legend>
          <div className="flex gap-2">
            {(Object.keys(CANAL_LABELS) as Canal[]).map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={canal === c}
                onClick={() => setCanal(c)}
                className={cn(
                  "flex-1 border px-2 py-3 text-[14px] font-medium transition-colors duration-200",
                  focusRing,
                  canal === c
                    ? "border-foreground bg-foreground text-background"
                    : "border-brand-border hover:border-foreground"
                )}
              >
                {CANAL_LABELS[c]}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <fieldset className="border border-brand-border bg-brand-light p-5">
        <legend className="sr-only">Tus métricas actuales</legend>
        <p className="text-[16px] font-medium">Introduce tus métricas actuales (opcional)</p>
        <p className="mb-4 mt-1 text-[14px] text-brand-muted">Verás dónde te sitúas en cada barra.</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {metrics.map((m) => (
            <label key={m.key} className="flex flex-col gap-1 text-[14px] text-brand-muted">
              {m.short}
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={values[m.key]}
                onChange={(e) => setValues({ ...values, [m.key]: e.target.value })}
                placeholder={m.placeholder}
                className={cn(field, "text-foreground")}
              />
            </label>
          ))}
        </div>
      </fieldset>

      <section aria-labelledby="rangos">
        <h2 id="rangos" className="mb-4 text-[20px] font-medium tracking-[-0.02em]">
          Rangos de referencia — {sector} · {CANAL_LABELS[canal]}{" "}
          <span className="text-[14px] font-light text-brand-muted">(España 2024-2025, P25–P75)</span>
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {metrics.map((m) => (
            <BenchCard key={m.key} metric={m} range={bench[m.key]} value={values[m.key]} />
          ))}
        </div>
      </section>
    </div>
  );
}
