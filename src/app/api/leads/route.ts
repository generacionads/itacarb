import { Resend } from "resend";
import { NextResponse } from "next/server";
import { CRITERIOS, NUM_AGENCIAS, puntuarAgencia, type CriterioKey } from "@/lib/calculadora-agencias";
import { EMAIL_RE, TRACKING_FIELDS, clean, type TrackingField } from "@/lib/pre-auditoria-validation";

/**
 * Leads de los interactivos del blog (por ahora, la calculadora de propuestas de agencias).
 * Avisa al equipo por email y guarda el contacto en la lista de lead magnets de Brevo.
 */

const NOTIFY_TO = process.env.PRE_AUDITORIA_NOTIFY_EMAIL || "hola@itacarb.es";
const NOTIFY_FROM = "Formulario Ítacarb <formulario@itacarb.es>";

const ORIGENES = { calculadora_agencias: "Calculadora de propuestas de agencias" } as const;
type Origen = keyof typeof ORIGENES;

// Anti-spam: con autocompletado un humano tarda más que esto desde que carga el componente.
const MIN_FILL_MS = 2500;

// Límite por IP en memoria ("best effort" en serverless: cada instancia tiene su contador).
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > RATE_MAX;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function row(label: string, value: string): string {
  if (!value) return "";
  return `<tr><td style="padding:4px 16px 4px 0;color:#6b6b7b;vertical-align:top;white-space:nowrap">${escapeHtml(label)}</td><td style="padding:4px 0">${escapeHtml(value)}</td></tr>`;
}

type Agencia = ReturnType<typeof puntuarAgencia>;

/** Reconstruye las puntuaciones desde el JSON del cliente, acotando todo (nunca se confía en él). */
function parseAgencias(raw: unknown): Agencia[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, NUM_AGENCIAS).map((item) => {
    const o = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
    const s = (o.scores && typeof o.scores === "object" ? o.scores : {}) as Record<string, unknown>;
    const scores = {} as Record<CriterioKey, number>;
    for (const c of CRITERIOS) {
      const v = Number(s[c.k]);
      scores[c.k] = Number.isInteger(v) && v >= 1 && v <= 5 ? v : 0;
    }
    return puntuarAgencia(clean(o.name, 40), scores);
  });
}

function internalHtml(
  email: string,
  origen: Origen,
  agencias: Agencia[],
  resumen: string,
  t: Record<TrackingField, string>,
  receivedAt: string
): string {
  const th = "padding:6px 10px;border:1px solid #ddd;text-align:left";
  const head = agencias.map((a) => `<th style="${th}">${escapeHtml(a.name)}</th>`).join("");
  const rows = CRITERIOS.map(
    (c) =>
      `<tr><td style="${th}">${escapeHtml(c.n)} (${c.w}%)</td>${agencias
        .map((a) => `<td style="${th}">${a.scores[c.k] || "–"}</td>`)
        .join("")}</tr>`
  ).join("");
  const total = agencias.map((a) => `<td style="${th};font-weight:bold">${a.total}</td>`).join("");

  return `
    <div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#36383a">
      <h2 style="margin:0 0 16px">Nueva descarga: ${escapeHtml(ORIGENES[origen])}</h2>
      <table style="border-collapse:collapse">${row("Email", email)}</table>
      ${
        agencias.length
          ? `<h3 style="margin:24px 0 8px">Comparativa</h3>
      <table style="border-collapse:collapse;font-size:14px">
        <thead><tr><th style="${th}">Criterio</th>${head}</tr></thead>
        <tbody>${rows}<tr><td style="${th};font-weight:bold">Total /100</td>${total}</tr></tbody>
      </table>
      <p>${escapeHtml(resumen)}</p>`
          : ""
      }
      <h3 style="margin:24px 0 8px">Origen</h3>
      <table style="border-collapse:collapse">
        ${row("utm_source", t.utm_source)}
        ${row("utm_medium", t.utm_medium)}
        ${row("utm_campaign", t.utm_campaign)}
        ${row("utm_content", t.utm_content)}
        ${row("utm_term", t.utm_term)}
        ${row("Referrer", t.referrer)}
        ${row("Página", t.page_url)}
      </table>
      <p style="margin-top:24px;color:#6b6b7b">Consentimiento de privacidad aceptado el ${escapeHtml(receivedAt)}.</p>
    </div>`;
}

async function notifyTeam(html: string, email: string, origen: Origen): Promise<boolean> {
  if (!process.env.RESEND_API_KEY) {
    console.warn("[leads] Resend no configurado (RESEND_API_KEY).");
    return false;
  }
  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
    from: NOTIFY_FROM,
    to: NOTIFY_TO,
    replyTo: email,
    subject: `[Blog] ${ORIGENES[origen]} — ${email}`,
    html,
  });
  if (error) console.error("[leads] email interno:", error);
  return !error;
}

async function saveToBrevo(email: string): Promise<boolean> {
  const listId = Number(process.env.BREVO_LEADMAGNETS_LIST_ID);
  if (!process.env.BREVO_API_KEY || !Number.isInteger(listId) || listId <= 0) {
    console.warn("[leads] Brevo no configurado (BREVO_API_KEY / BREVO_LEADMAGNETS_LIST_ID).");
    return false;
  }
  const res = await fetch("https://api.brevo.com/v3/contacts", {
    method: "POST",
    headers: { "Content-Type": "application/json", "api-key": process.env.BREVO_API_KEY },
    body: JSON.stringify({ email, listIds: [listId], updateEnabled: true }),
  });
  if (!res.ok) console.error("[leads] Brevo:", res.status, await res.text());
  return res.ok;
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Solicitud no válida" }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Solicitud no válida" }, { status: 400 });
  }

  // Bots: honeypot relleno o envío demasiado rápido → falso éxito, sin enviar nada.
  const fillMs = Number(body.fill_ms);
  if (body.contacto_web || !Number.isFinite(fillMs) || fillMs < MIN_FILL_MS) {
    return NextResponse.json({ ok: true });
  }

  const origen = typeof body.origen === "string" && body.origen in ORIGENES ? (body.origen as Origen) : null;
  const email = clean(body.email, 254).toLowerCase();
  const consent = body.consent === true || body.consent === "on" || body.consent === "true";
  if (!origen || !EMAIL_RE.test(email) || !consent) {
    return NextResponse.json({ error: "validation" }, { status: 400 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Demasiados intentos" }, { status: 429 });
  }

  const tracking = {} as Record<TrackingField, string>;
  for (const f of TRACKING_FIELDS) tracking[f] = clean(body[f], 300);

  const agencias = parseAgencias(body.agencias);
  const resumen = clean(body.resumen, 400);
  const html = internalHtml(email, origen, agencias, resumen, tracking, new Date().toISOString());

  const [internalOk, brevoOk] = await Promise.all([
    notifyTeam(html, email, origen).catch((err) => {
      console.error("[leads] Resend:", err);
      return false;
    }),
    saveToBrevo(email).catch((err) => {
      console.error("[leads] Brevo:", err);
      return false;
    }),
  ]);

  // Sin aviso ni contacto guardado el lead se pierde: se deja en el log y se responde error.
  if (!internalOk && !brevoOk) {
    console.error("[leads] Lead sin registrar:", email, origen);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, recorded: true });
}
