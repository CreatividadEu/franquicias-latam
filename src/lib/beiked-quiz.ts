/**
 * Beiked franchise quiz — the five prospecting questions shown before the
 * landing opens, shared by the quiz UI, the lead endpoint and the admin view.
 *
 * Answers are stored on a FormLead (no schema change): the capital band in
 * `investmentRange`, the city in `city`/`cityInterest`, the role in
 * `experience`, and a readable "Clave: valor" summary in `message` that the
 * admin page parses back into columns.
 */

export const BEIKED_QUIZ_SOURCE = "beiked_quiz";
export const BEIKED_QUIZ_VERSION = "beiked-quiz-v1";
/** Set once the phone is verified; the server then renders the landing open. */
export const BEIKED_QUIZ_COOKIE = "bk_quiz_ok";

export type Option = { key: string; label: string; points: number };

export const CAPITAL_OPTIONS: Option[] = [
  { key: "bk-lt150", label: "Menos de $150 M", points: 0 },
  { key: "bk-150-300", label: "Entre $150 M y $300 M", points: 2 },
  { key: "bk-300plus", label: "Más de $300 M", points: 3 },
];

export const TIMELINE_OPTIONS: Option[] = [
  { key: "0-3", label: "En los próximos 3 meses", points: 3 },
  { key: "3-6", label: "En 3 a 6 meses", points: 3 },
  { key: "6-12", label: "En 6 a 12 meses", points: 2 },
  { key: "12+", label: "En más de un año", points: 1 },
];

export const ROLE_OPTIONS: Option[] = [
  { key: "bk-operator", label: "Yo lo opero en el día a día", points: 3 },
  { key: "bk-partner", label: "Con un socio que lo opera", points: 2 },
  { key: "bk-investor", label: "Invierto y pongo un administrador", points: 1 },
];

export const AGE_MIN = 18;
export const AGE_MAX = 99;

export type QuizAnswers = {
  capital: string;
  city: string;
  age: number;
  timeline: string;
  role: string;
};

const find = (opts: Option[], key: string) => opts.find((o) => o.key === key);

export function labelFor(kind: "capital" | "timeline" | "role", key: string) {
  const opts = kind === "capital" ? CAPITAL_OPTIONS : kind === "timeline" ? TIMELINE_OPTIONS : ROLE_OPTIONS;
  return find(opts, key)?.label ?? key;
}

/** Returns a cleaned copy of the answers, or null if anything is missing or invalid. */
export function parseAnswers(raw: unknown): QuizAnswers | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const capital = typeof r.capital === "string" ? r.capital : "";
  const timeline = typeof r.timeline === "string" ? r.timeline : "";
  const role = typeof r.role === "string" ? r.role : "";
  const city = typeof r.city === "string" ? r.city.trim().replace(/\s+/g, " ").slice(0, 80) : "";
  const age = typeof r.age === "number" ? Math.round(r.age) : Number.parseInt(String(r.age ?? ""), 10);
  if (!find(CAPITAL_OPTIONS, capital)) return null;
  if (!find(TIMELINE_OPTIONS, timeline)) return null;
  if (!find(ROLE_OPTIONS, role)) return null;
  if (city.length < 2) return null;
  if (!Number.isFinite(age) || age < AGE_MIN || age > AGE_MAX) return null;
  return { capital, city, age, timeline, role };
}

/**
 * Internal prioritisation for the sales team (never shown to the candidate).
 * Capital 0–3 + timeline 1–3 + role 1–3 → A ≥ 8, B 6–7, C ≤ 5.
 */
export function scoreAnswers(a: QuizAnswers) {
  const points =
    (find(CAPITAL_OPTIONS, a.capital)?.points ?? 0) +
    (find(TIMELINE_OPTIONS, a.timeline)?.points ?? 0) +
    (find(ROLE_OPTIONS, a.role)?.points ?? 0);
  const tier = points >= 8 ? "A" : points >= 6 ? "B" : "C";
  return { points, max: 9, tier } as const;
}

export const QUIZ_LINE_KEYS = {
  capital: "Capital líquido demostrable",
  city: "Ciudad",
  age: "Edad",
  timeline: "Apertura",
  role: "Rol en el negocio",
  tier: "Perfil",
  verified: "Teléfono verificado por SMS",
} as const;

/** Readable summary stored in FormLead.message ("Clave: valor" per line). */
export function buildQuizMessage(a: QuizAnswers, consent: string) {
  const s = scoreAnswers(a);
  return [
    `Quiz Beiked (${BEIKED_QUIZ_VERSION})`,
    `${QUIZ_LINE_KEYS.capital}: ${labelFor("capital", a.capital)} (COP)`,
    `${QUIZ_LINE_KEYS.city}: ${a.city}`,
    `${QUIZ_LINE_KEYS.age}: ${a.age}`,
    `${QUIZ_LINE_KEYS.timeline}: ${labelFor("timeline", a.timeline)}`,
    `${QUIZ_LINE_KEYS.role}: ${labelFor("role", a.role)}`,
    `${QUIZ_LINE_KEYS.tier}: ${s.tier} (${s.points}/${s.max})`,
    `${QUIZ_LINE_KEYS.verified}: sí`,
    consent,
  ].join("\n");
}

/** Parses the "Clave: valor" lines back into a map (admin view). */
export function parseQuizMessage(message: string | null | undefined) {
  const out: Record<string, string> = {};
  for (const line of (message ?? "").split("\n")) {
    const i = line.indexOf(": ");
    if (i > 0) out[line.slice(0, i).trim()] = line.slice(i + 2).trim();
  }
  return out;
}
