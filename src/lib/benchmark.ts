/**
 * Benchmark sectorial (/recursos/benchmark) — copy y rangos de referencia.
 * Portado de la herramienta de Ítaca Suite. Solo español.
 */

export const BENCHMARK_PATH = "/recursos/benchmark" as const;

export const BENCHMARK_COPY = {
  name: "Benchmark sectorial express",
  cardDescription:
    "Compara tus métricas de Google, Meta y LinkedIn Ads con los rangos de tu sector.",
  cardCta: "Comparar",
  image: { src: "/recursos/benchmark.webp", alt: "" },
  metaTitle: "Benchmark sectorial de campañas: CPL, CPA, CTR, CPM y ROAS",
  metaDescription:
    "Compara gratis el rendimiento de tus campañas de Google, Meta y LinkedIn Ads con los rangos de referencia de tu sector en España.",
  subtitle:
    "¿Tus campañas están rindiendo bien o mal? Compara tus métricas con los rangos del mercado por sector y canal. Introduce tus datos para ver exactamente dónde te sitúas.",
  methodology:
    "Rangos P25-P75 basados en análisis de cuentas españolas activas (2024-2025), informes de WordStream, HubSpot y datos propios de Ítacarb. Pueden variar según presupuesto mínimo, segmentación y estacionalidad.",
  ctaHeading: "¿Tus métricas están lejos del benchmark?",
  ctaBody: "En 15 minutos revisamos contigo las causas y las palancas de mejora.",
  ctaButton: "Reservar consulta gratis",
} as const;

export const CANAL_LABELS = {
  google: "Google Ads",
  meta: "Meta Ads",
  linkedin: "LinkedIn Ads",
} as const;

export const SECTORS = [
  "Ecommerce / Retail",
  "SaaS B2B",
  "Lead Gen B2B",
  "Inmobiliario",
  "Salud y Bienestar",
  "Educación / Formación",
  "Hostelería y Turismo",
  "Legal / Finanzas",
  "Automoción",
  "Servicios locales",
] as const

export type Sector = typeof SECTORS[number]
export type Canal = "google" | "meta" | "linkedin"

export interface Benchmark {
  cpl:  [number, number]
  cpa:  [number, number]
  ctr:  [number, number]
  roas: [number, number]
  cpm:  [number, number]
}

export const DATA: Record<Sector, Record<Canal, Benchmark>> = {
  "Ecommerce / Retail":   { google: { cpl:[1,5],   cpa:[12,40],  ctr:[3,7],    roas:[4,9],  cpm:[3,8]   }, meta: { cpl:[1,4],   cpa:[10,30],  ctr:[0.8,2.5],roas:[3,8], cpm:[5,14]  }, linkedin: { cpl:[15,50], cpa:[40,120], ctr:[0.3,1],  roas:[1,3], cpm:[20,45] } },
  "SaaS B2B":             { google: { cpl:[30,100],cpa:[80,280], ctr:[2,5],    roas:[2,6],  cpm:[4,12]  }, meta: { cpl:[15,60], cpa:[60,200], ctr:[0.5,2],  roas:[2,5], cpm:[6,16]  }, linkedin: { cpl:[40,120],cpa:[100,350],ctr:[0.4,1.2],roas:[1,4], cpm:[25,55] } },
  "Lead Gen B2B":         { google: { cpl:[25,80], cpa:[60,200], ctr:[2,5],    roas:[2,5],  cpm:[4,10]  }, meta: { cpl:[12,45], cpa:[50,160], ctr:[0.6,1.8],roas:[2,4], cpm:[5,14]  }, linkedin: { cpl:[35,100],cpa:[90,300], ctr:[0.3,1],  roas:[1,3], cpm:[22,50] } },
  "Inmobiliario":         { google: { cpl:[8,35],  cpa:[50,200], ctr:[2,5],    roas:[3,8],  cpm:[3,9]   }, meta: { cpl:[6,25],  cpa:[40,150], ctr:[0.7,2],  roas:[3,7], cpm:[5,13]  }, linkedin: { cpl:[20,60], cpa:[80,250], ctr:[0.3,0.9],roas:[1,3], cpm:[18,40] } },
  "Salud y Bienestar":    { google: { cpl:[3,15],  cpa:[20,65],  ctr:[3,7],    roas:[4,9],  cpm:[3,8]   }, meta: { cpl:[2,12],  cpa:[15,50],  ctr:[1,3],    roas:[3,8], cpm:[5,14]  }, linkedin: { cpl:[12,40], cpa:[50,150], ctr:[0.3,0.9],roas:[1,3], cpm:[18,40] } },
  "Educación / Formación":{ google: { cpl:[8,30],  cpa:[40,120], ctr:[2,5],    roas:[3,7],  cpm:[3,8]   }, meta: { cpl:[5,20],  cpa:[25,80],  ctr:[0.8,2.5],roas:[3,7], cpm:[5,13]  }, linkedin: { cpl:[25,70], cpa:[80,220], ctr:[0.3,1],  roas:[1,3], cpm:[20,45] } },
  "Hostelería y Turismo": { google: { cpl:[5,20],  cpa:[25,80],  ctr:[3,8],    roas:[5,12], cpm:[2,7]   }, meta: { cpl:[3,14],  cpa:[15,55],  ctr:[1,3.5],  roas:[4,10],cpm:[4,12]  }, linkedin: { cpl:[15,45], cpa:[60,180], ctr:[0.3,0.8],roas:[1,3], cpm:[18,40] } },
  "Legal / Finanzas":     { google: { cpl:[20,80], cpa:[80,300], ctr:[1.5,4],  roas:[2,6],  cpm:[5,15]  }, meta: { cpl:[10,40], cpa:[50,180], ctr:[0.5,1.8],roas:[2,5], cpm:[6,18]  }, linkedin: { cpl:[30,90], cpa:[100,350],ctr:[0.3,0.9],roas:[1,3], cpm:[22,55] } },
  "Automoción":           { google: { cpl:[6,25],  cpa:[40,160], ctr:[2,5],    roas:[3,8],  cpm:[3,9]   }, meta: { cpl:[4,18],  cpa:[30,120], ctr:[0.8,2.5],roas:[3,7], cpm:[5,14]  }, linkedin: { cpl:[15,50], cpa:[80,250], ctr:[0.3,0.9],roas:[1,3], cpm:[18,40] } },
  "Servicios locales":    { google: { cpl:[3,12],  cpa:[15,50],  ctr:[3,8],    roas:[4,10], cpm:[2,7]   }, meta: { cpl:[2,10],  cpa:[12,40],  ctr:[1,3.5],  roas:[3,8], cpm:[4,12]  }, linkedin: { cpl:[12,35], cpa:[50,150], ctr:[0.3,0.8],roas:[1,3], cpm:[15,35] } },
}
