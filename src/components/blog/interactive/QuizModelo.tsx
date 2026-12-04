"use client";

import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { trackInteractive } from "@/lib/interactive-tracking";
import { box, btnGhost, btnPrimary, eyebrow, focusRing, title } from "./styles";

type Modelo = "agencia" | "consultora" | "freelance" | "inhouse";
type Pesos = Partial<Record<Modelo, number>>;

const ORDER: Modelo[] = ["agencia", "consultora", "freelance", "inhouse"];

const QUESTIONS: { q: string; o: [string, Pesos][] }[] = [
  {
    q: "¿Cuánto puedes invertir al mes en el servicio (sin contar el presupuesto de anuncios)?",
    o: [
      ["Menos de 500 €", { freelance: 2 }],
      ["Entre 500 y 1.500 €", { freelance: 1, agencia: 2 }],
      ["Entre 1.500 y 4.000 €", { agencia: 2, consultora: 1 }],
      ["Más de 4.000 €", { agencia: 1, consultora: 1, inhouse: 2 }],
    ],
  },
  {
    q: "¿Qué necesitas principalmente?",
    o: [
      ["Ejecutar una acción concreta (una campaña, una web…)", { freelance: 2, agencia: 1 }],
      ["Gestionar varios canales a la vez", { agencia: 3 }],
      ["Definir estrategia y prioridades", { consultora: 3 }],
      ["Crear capacidad propia a largo plazo", { inhouse: 3, consultora: 1 }],
    ],
  },
  {
    q: "¿Tienes a alguien en tu empresa dedicado a marketing?",
    o: [
      ["No, nadie", { agencia: 2, freelance: 1 }],
      ["Sí, pero con poca experiencia", { consultora: 2, agencia: 1 }],
      ["Sí, con experiencia", { consultora: 1, inhouse: 2, freelance: 1 }],
    ],
  },
  {
    q: "¿En cuántos canales quieres trabajar (SEO, Google Ads, Meta, email…)?",
    o: [
      ["En uno", { freelance: 3 }],
      ["En dos o tres", { agencia: 2, consultora: 1 }],
      ["En cuatro o más", { agencia: 2, inhouse: 1 }],
    ],
  },
  {
    q: "¿Con qué urgencia necesitas resultados?",
    o: [
      ["En semanas", { agencia: 2, freelance: 1 }],
      ["Puedo esperar unos meses", { consultora: 1, agencia: 1 }],
      ["Es un proyecto a largo plazo", { inhouse: 2, consultora: 1 }],
    ],
  },
];

const RESULTS: Record<Modelo, { t: string; x: string; c: string }> = {
  agencia: {
    t: "Una agencia de marketing",
    x: "Necesitas un equipo que ejecute en varios canales a la vez y que responda rápido. Busca una agencia con experiencia en tu sector, que deje las cuentas a tu nombre y que informe con métricas de negocio.",
    c: "Pide una propuesta sin compromiso",
  },
  consultora: {
    t: "Una consultora de marketing",
    x: "Tu reto principal es decidir qué hacer y en qué orden. Una consultora te ayuda a definir estrategia, prioridades y KPI, y puede acompañar a tu equipo o a tus proveedores en la ejecución.",
    c: "Solicita un diagnóstico gratuito",
  },
  freelance: {
    t: "Un freelance especializado",
    x: "Para un canal concreto y un presupuesto ajustado, un buen freelance puede ser suficiente. Asegúrate de que tenga casos demostrables y de que no dependas de una sola persona sin plan B.",
    c: "¿Dudas? Te damos una segunda opinión",
  },
  inhouse: {
    t: "Un equipo interno (con apoyo externo al inicio)",
    x: "Tienes presupuesto y visión a largo plazo: tiene sentido construir equipo propio. Un apoyo externo al principio acelera la puesta en marcha, la medición y la formación.",
    c: "Hablemos de cómo estructurarlo",
  },
};

function calcularResultado(answers: number[]): Modelo {
  const s: Record<Modelo, number> = { agencia: 0, consultora: 0, freelance: 0, inhouse: 0 };
  answers.forEach((k, qi) => {
    const pesos = QUESTIONS[qi].o[k][1];
    for (const key of Object.keys(pesos) as Modelo[]) s[key] += pesos[key] ?? 0;
  });
  return ORDER.reduce((a, b) => (s[b] > s[a] ? b : a), ORDER[0]);
}

export function QuizModelo() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<Modelo | null>(null);
  const started = useRef(false);
  const focusNext = useRef(false);
  const optsRef = useRef<HTMLDivElement>(null);

  // Tras avanzar de pregunta, el foco pasa a la primera opción (como en el fragmento original).
  useEffect(() => {
    if (focusNext.current) {
      focusNext.current = false;
      optsRef.current?.querySelector("button")?.focus();
    }
  }, [step]);

  function pick(k: number) {
    if (!started.current) {
      started.current = true;
      trackInteractive("itc_quiz_start", { interactive: "test_modelo" });
    }
    const next = [...answers];
    next[step] = k;
    setAnswers(next);
    if (step < QUESTIONS.length - 1) {
      focusNext.current = true;
      setStep(step + 1);
    } else {
      const best = calcularResultado(next);
      setResult(best);
      trackInteractive("itc_quiz_complete", { interactive: "test_modelo", resultado: best });
    }
  }

  function restart() {
    setStep(0);
    setAnswers([]);
    setResult(null);
  }

  const item = QUESTIONS[step];
  const r = result ? RESULTS[result] : null;

  return (
    <section className={box} aria-label="Test: ¿Qué modelo de marketing necesitas?">
      <p className={eyebrow}>Test rápido · 1 minuto</p>
      <h3 className={title}>¿Qué modelo de marketing necesitas?</h3>

      {r && result ? (
        <div className="border-l-4 border-brand-accent bg-background p-5" aria-live="polite">
          <p className={eyebrow}>Tu resultado</p>
          <h4 className="mb-2 text-[20px] font-medium tracking-[-0.02em] text-foreground">{r.t}</h4>
          <p className="mb-4">{r.x}</p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/contacto"
              className={btnPrimary}
              onClick={() =>
                trackInteractive("itc_cta_click", { interactive: "test_modelo", resultado: result })
              }
            >
              {r.c}
            </Link>
            <button type="button" className={btnGhost} onClick={restart}>
              Repetir test
            </button>
          </div>
        </div>
      ) : (
        <div>
          <div className="mb-2 h-1.5 overflow-hidden bg-brand-border" aria-hidden="true">
            <div
              className="h-full bg-brand-accent transition-[width] duration-300"
              style={{ width: `${(step / QUESTIONS.length) * 100}%` }}
            />
          </div>
          <p className="mb-4 text-[14px] text-brand-muted" aria-live="polite">
            Pregunta {step + 1} de {QUESTIONS.length}
          </p>
          <p className="mb-4 text-[18px] font-medium leading-snug">{item.q}</p>
          <div ref={optsRef} role="group" aria-label={item.q} className="grid gap-2.5 sm:grid-cols-2">
            {item.o.map(([label], k) => (
              <button
                key={label}
                type="button"
                aria-pressed={answers[step] === k}
                onClick={() => pick(k)}
                className={cn(
                  "w-full border bg-background px-4 py-3.5 text-left transition-colors duration-150 hover:border-foreground",
                  answers[step] === k ? "border-brand-accent" : "border-brand-border",
                  focusRing,
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="mt-4 flex min-h-6 items-center">
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className={cn("text-[15px] text-brand-muted hover:text-foreground", focusRing)}
              >
                ← Anterior
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
