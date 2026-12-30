/** Consulta gratis de 15 minutos (/consulta-gratis). Solo español. */

export const CONSULTA_PATH = "/consulta-gratis" as const;

export const CONSULTA_COPY = {
  name: "Consulta gratis de 15 minutos",
  cardDescription: "Elige un horario y revisamos tu caso contigo, sin coste.",
  cardCta: "Reservar",
  image: { src: "/recursos/consulta-gratis.webp", alt: "" },
  metaTitle: "Consulta gratis de marketing (15 minutos)",
  metaDescription:
    "Reserva una consulta gratis de 15 minutos con Ítacarb y revisamos juntos la situación de tu marketing.",
  heading: "Consulta gratis de 15 minutos",
  subtitle:
    "Elige el horario que mejor te venga. Cuéntanos tu situación y te decimos por dónde empezaríamos.",
  points: [
    {
      title: "Tu punto de partida",
      body: "Revisamos tu situación y tu objetivo para entender qué necesita tu negocio.",
    },
    {
      title: "Palancas de mejora",
      body: "Te señalamos las principales oportunidades y por dónde empezaríamos.",
    },
    {
      title: "Sin compromiso",
      body: "Son 15 minutos sin coste. Tú decides después si quieres dar el siguiente paso.",
    },
  ],
  cta: "Reservar mi consulta gratis",
} as const;
