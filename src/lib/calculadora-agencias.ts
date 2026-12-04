/** Criterios y puntuación de la calculadora de propuestas (cliente y servidor). */

export const CRITERIOS = [
  { k: "sector", n: "Experiencia en tu sector", w: 20 },
  { k: "casos", n: "Casos con datos verificables", w: 20 },
  { k: "equipo", n: "Equipo que llevará tu cuenta", w: 15 },
  { k: "reporting", n: "Reporting orientado a negocio", w: 15 },
  { k: "datos", n: "Cuentas y datos a tu nombre", w: 15 },
  { k: "precio", n: "Precio y permanencia claros", w: 15 },
] as const;

export type CriterioKey = (typeof CRITERIOS)[number]["k"];

export const NUM_AGENCIAS = 3;

export interface AgenciaResultado {
  name: string;
  /** Puntuación ponderada sobre 100. */
  total: number;
  /** Criterios valorados (de 6). */
  done: number;
  /** 1–5 por criterio; 0 = sin valorar. */
  scores: Record<CriterioKey, number>;
}

export function puntuarAgencia(name: string, scores: Record<CriterioKey, number>): AgenciaResultado {
  let total = 0;
  let done = 0;
  for (const c of CRITERIOS) {
    const v = scores[c.k];
    if (v) {
      done++;
      total += c.w * v;
    }
  }
  return { name: name.trim() || "Sin nombre", total: Math.round(total / 5), done, scores };
}

/** Texto de resumen y agencia ganadora (-1 si no hay una clara). */
export function resumenComparativa(d: AgenciaResultado[]): { text: string; winner: number } {
  const complete = d.filter((x) => x.done === CRITERIOS.length);
  let best = -1;
  let bestV = -1;
  d.forEach((x, i) => {
    if (x.done === CRITERIOS.length && x.total > bestV) {
      bestV = x.total;
      best = i;
    }
  });
  const tie = complete.filter((x) => x.total === bestV).length > 1;

  let text: string;
  if (complete.length === 0) {
    text = "Completa los 6 criterios de al menos dos agencias para ver cuál encaja mejor.";
  } else if (complete.length === 1) {
    text = `Ya tienes una agencia valorada (${d[best].name}: ${bestV}/100). Completa otra para comparar.`;
  } else if (tie) {
    text = `Hay empate en la puntuación más alta (${bestV}/100). Desempata con el criterio que más pese para ti o con una segunda reunión.`;
  } else {
    text = `${d[best].name} obtiene la mejor puntuación: ${bestV}/100. ${
      bestV < 60
        ? "Ojo: ninguna supera 60/100; quizá te convenga pedir más propuestas."
        : "Antes de firmar, revisa por escrito las condiciones de permanencia y la propiedad de las cuentas."
    }`;
  }

  return { text, winner: !tie && complete.length > 1 ? best : -1 };
}
