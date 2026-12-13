"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AGE_MAX,
  AGE_MIN,
  BEIKED_QUIZ_COOKIE,
  CAPITAL_OPTIONS,
  ROLE_OPTIONS,
  TIMELINE_OPTIONS,
  type Option,
} from "@/lib/beiked-quiz";
import { BEIKED } from "../data";
import { consentRecord } from "./submitLead";
import { track } from "./track";

/**
 * Quiz gate: five prospecting questions, one per screen (Typeform-style),
 * then name + mobile verified by SMS code (same /api/sms/send and
 * /api/sms/verify as the home quiz). Once the code checks out the lead is
 * saved as `beiked_quiz`, a cookie is set and the page re-renders open.
 */

type Step = "intro" | "capital" | "city" | "age" | "timeline" | "role" | "contact" | "code" | "done";
const QUESTIONS = ["capital", "city", "age", "timeline", "role"] as const;
type QuestionStep = (typeof QUESTIONS)[number];
const ORDER: Step[] = ["intro", ...QUESTIONS, "contact", "code", "done"];

const ART: Record<Step, { src: string; w: number; h: number; tone: "rubine" | "yellow" | "pink" }> = {
  intro: { src: "/beiked/stk-good-vibes.png", w: 520, h: 462, tone: "rubine" },
  capital: { src: "/beiked/il-cookie-rubine.png", w: 520, h: 520, tone: "yellow" },
  city: { src: "/beiked/il-smile-rubine.png", w: 640, h: 645, tone: "pink" },
  age: { src: "/beiked/il-wow-white.png", w: 640, h: 645, tone: "rubine" },
  timeline: { src: "/beiked/il-hand-rubine.png", w: 520, h: 526, tone: "yellow" },
  role: { src: "/beiked/il-baker-rubine.png", w: 760, h: 831, tone: "pink" },
  contact: { src: "/beiked/stk-take-your-pick.png", w: 460, h: 449, tone: "rubine" },
  code: { src: "/beiked/stk-prueba-calidad.png", w: 560, h: 322, tone: "yellow" },
  done: { src: "/beiked/stk-twins.png", w: 460, h: 460, tone: "pink" },
};

const CHEERS = ["¡Anotado!", "¡Eso huele bien!", "¡Buena esa!", "¡Una más al horno!", "¡Casi listo!"];

const DIAL = [
  { iso: "CO", code: "+57", label: "🇨🇴 +57" },
  { iso: "EC", code: "+593", label: "🇪🇨 +593" },
  { iso: "PA", code: "+507", label: "🇵🇦 +507" },
  { iso: "PE", code: "+51", label: "🇵🇪 +51" },
  { iso: "MX", code: "+52", label: "🇲🇽 +52" },
  { iso: "CL", code: "+56", label: "🇨🇱 +56" },
  { iso: "ES", code: "+34", label: "🇪🇸 +34" },
  { iso: "US", code: "+1", label: "🇺🇸 +1" },
];

const LETTERS = ["A", "B", "C", "D"];
const RESEND_SECONDS = 30;

type Answers = { capital: string; city: string; age: string; timeline: string; role: string };
const EMPTY: Answers = { capital: "", city: "", age: "", timeline: "", role: "" };

function setOpenCookie() {
  document.cookie = `${BEIKED_QUIZ_COOKIE}=1; path=/beiked; max-age=${60 * 60 * 24 * 60}; samesite=lax`;
}

async function postJSON(url: string, body: unknown) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data: data as Record<string, unknown> };
}

export function QuizGate() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("intro");
  const [answers, setAnswers] = useState<Answers>(EMPTY);
  const [cheer, setCheer] = useState<{ id: number; text: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState("");
  const [dial, setDial] = useState(DIAL[0].code);
  const [number, setNumber] = useState("");
  const [terms, setTerms] = useState(false);
  const [dataOk, setDataOk] = useState(false);
  const [code, setCode] = useState("");
  const [resendIn, setResendIn] = useState(0);

  const headingRef = useRef<HTMLHeadingElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const advanceTimer = useRef<number>(0);

  const idx = ORDER.indexOf(step);
  const qIndex = QUESTIONS.indexOf(step as QuestionStep);
  const baked = qIndex >= 0 ? qIndex : step === "intro" ? 0 : QUESTIONS.length;
  const phone = `${dial}${number.replace(/\D/g, "").replace(/^0+/, "")}`;
  const country = DIAL.find((d) => d.code === dial)?.iso ?? "";

  // Focus the input (text steps) or the heading on every step change.
  useEffect(() => {
    const t = window.setTimeout(() => {
      if (inputRef.current) inputRef.current.focus({ preventScroll: true });
      else headingRef.current?.focus({ preventScroll: true });
    }, 60);
    return () => window.clearTimeout(t);
  }, [step]);

  useEffect(() => () => window.clearTimeout(advanceTimer.current), []);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = window.setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [resendIn]);

  const go = useCallback((s: Step) => {
    setError(null);
    setStep(s);
  }, []);

  const next = useCallback(() => go(ORDER[Math.min(ORDER.indexOf(step) + 1, ORDER.length - 1)]), [go, step]);

  const back = () => {
    window.clearTimeout(advanceTimer.current);
    if (step === "code") return go("contact");
    go(ORDER[Math.max(idx - 1, 0)]);
  };

  const celebrate = (n: number) => {
    setCheer({ id: Date.now(), text: CHEERS[n % CHEERS.length] });
  };

  const answer = (key: QuestionStep, value: string) => {
    setAnswers((a) => ({ ...a, [key]: value }));
    track("quiz_answer", { question: key, value });
    celebrate(QUESTIONS.indexOf(key));
    window.clearTimeout(advanceTimer.current);
    advanceTimer.current = window.setTimeout(() => go(ORDER[ORDER.indexOf(key) + 1]), 420);
  };

  const submitText = (key: "city" | "age") => {
    const v = answers[key].trim();
    if (key === "city" && v.length < 2) return setError("Escribe la ciudad donde quieres abrir.");
    if (key === "age") {
      const n = Number.parseInt(v, 10);
      if (!Number.isFinite(n) || n < AGE_MIN || n > AGE_MAX) {
        return setError(`Escribe tu edad en números (entre ${AGE_MIN} y ${AGE_MAX}).`);
      }
    }
    answer(key, v);
  };

  async function sendCode(ev?: React.FormEvent) {
    ev?.preventDefault();
    if (name.trim().length < 2) return setError("Cuéntanos tu nombre.");
    const digits = number.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 12) return setError("Revisa tu número de celular.");
    if (!terms || !dataOk) return setError("Necesitamos tus dos autorizaciones para escribirte.");
    setBusy(true);
    setError(null);
    const r = await postJSON("/api/sms/send", { phone }).catch(() => null);
    setBusy(false);
    if (!r?.ok) {
      track("quiz_error", { at: "sms_send", status: r?.status ?? 0 });
      return setError(
        typeof r?.data?.error === "string" && r.status < 500
          ? (r.data.error as string)
          : "No pudimos enviar el SMS. Revisa el número e inténtalo de nuevo.",
      );
    }
    track("quiz_code_sent", { country });
    setCode("");
    setResendIn(RESEND_SECONDS);
    go("code");
  }

  async function resend() {
    if (resendIn > 0 || busy) return;
    setBusy(true);
    const r = await postJSON("/api/sms/send", { phone }).catch(() => null);
    setBusy(false);
    if (!r?.ok) return setError("No pudimos reenviar el código. Inténtalo en un momento.");
    setError(null);
    setResendIn(RESEND_SECONDS);
  }

  async function verify(ev?: React.FormEvent) {
    ev?.preventDefault();
    const c = code.replace(/\D/g, "");
    if (c.length < 4) return setError("Escribe el código de 6 dígitos que te llegó.");
    setBusy(true);
    setError(null);
    const v = await postJSON("/api/sms/verify", { phone, code: c }).catch(() => null);
    if (!v?.ok || v.data.verified !== true) {
      setBusy(false);
      track("quiz_error", { at: "sms_verify", status: v?.status ?? 0 });
      return setError("Ese código no coincide o ya expiró. Revísalo o pide uno nuevo.");
    }
    await saveLead();
  }

  async function saveLead() {
    setBusy(true);
    const r = await postJSON("/api/leads/beiked-quiz", {
      name: name.trim(),
      phone,
      country,
      answers: { ...answers, age: Number.parseInt(answers.age, 10) },
      consent: true,
      consentText: consentRecord(),
    }).catch(() => null);
    setBusy(false);
    if (!r?.ok) {
      track("quiz_error", { at: "lead", status: r?.status ?? 0 });
      if (r?.status === 403) {
        go("code");
        return setError("Tu verificación expiró. Pide un código nuevo.");
      }
      return setError("Verificamos tu número, pero no pudimos guardar tus respuestas. Toca «Reintentar».");
    }
    track("quiz_verified", { country });
    setOpenCookie();
    go("done");
  }

  const open = useCallback(() => {
    track("cta_click", { label: "quiz_open" });
    router.refresh();
  }, [router]);

  // Auto-open shortly after the success screen.
  useEffect(() => {
    if (step !== "done") return;
    const t = window.setTimeout(open, 2200);
    return () => window.clearTimeout(t);
  }, [step, open]);

  // Keyboard: Enter starts; A–D pick an option on choice steps.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName)) return;
      if (step === "intro" && e.key === "Enter") {
        e.preventDefault();
        track("quiz_start");
        next();
        return;
      }
      const opts = step === "capital" ? CAPITAL_OPTIONS : step === "timeline" ? TIMELINE_OPTIONS : step === "role" ? ROLE_OPTIONS : null;
      if (!opts) return;
      const i = LETTERS.indexOf(e.key.toUpperCase());
      if (i >= 0 && i < opts.length) {
        e.preventDefault();
        answer(step as QuestionStep, opts[i].key);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, next]);

  const art = ART[step];
  const first = name.trim().split(/\s+/)[0];

  const choice = (key: QuestionStep, title: string, help: string, opts: Option[]) => (
    <>
      <p className="bk-quiz__kicker">
        Pregunta {QUESTIONS.indexOf(key) + 1} de {QUESTIONS.length}
      </p>
      <h2 className="bk-quiz__title" ref={headingRef} tabIndex={-1} id="bk-quiz-title">
        {title}
      </h2>
      {help && <p className="bk-quiz__help">{help}</p>}
      <div className="bk-quiz__opts" role="radiogroup" aria-labelledby="bk-quiz-title">
        {opts.map((o, i) => {
          const on = answers[key] === o.key;
          return (
            <button
              key={o.key}
              type="button"
              role="radio"
              aria-checked={on}
              className={`bk-quiz__opt${on ? " is-on" : ""}`}
              onClick={() => answer(key, o.key)}
            >
              <span className="bk-quiz__letter" aria-hidden>
                {LETTERS[i]}
              </span>
              <span className="bk-quiz__optl">{o.label}</span>
              <span className="bk-quiz__tick" aria-hidden>
                ✓
              </span>
            </button>
          );
        })}
      </div>
      <p className="bk-quiz__hint" aria-hidden>
        Toca una opción o pulsa {LETTERS.slice(0, opts.length).join(" · ")}
      </p>
    </>
  );

  const text = (key: "city" | "age", title: string, help: string, placeholder: string) => (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submitText(key);
      }}
      noValidate
    >
      <p className="bk-quiz__kicker">
        Pregunta {QUESTIONS.indexOf(key) + 1} de {QUESTIONS.length}
      </p>
      <h2 className="bk-quiz__title" ref={headingRef} tabIndex={-1} id="bk-quiz-title">
        <label htmlFor={`bk-quiz-${key}`}>{title}</label>
      </h2>
      {help && <p className="bk-quiz__help">{help}</p>}
      <input
        ref={inputRef}
        id={`bk-quiz-${key}`}
        className="bk-quiz__line"
        value={answers[key]}
        onChange={(e) => {
          const v = key === "age" ? e.target.value.replace(/\D/g, "").slice(0, 2) : e.target.value;
          setAnswers((a) => ({ ...a, [key]: v }));
          if (error) setError(null);
        }}
        inputMode={key === "age" ? "numeric" : "text"}
        autoComplete={key === "city" ? "address-level2" : "off"}
        placeholder={placeholder}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? "bk-quiz-err" : undefined}
        maxLength={key === "age" ? 2 : 80}
      />
      <div className="bk-quiz__row">
        <button type="submit" className="bk-btn bk-btn--rubine">
          OK ✓
        </button>
        <span className="bk-quiz__hint" aria-hidden>
          o pulsa Enter ↵
        </span>
      </div>
    </form>
  );

  let body: React.ReactNode;
  switch (step) {
    case "intro":
      body = (
        <>
          <p className="bk-quiz__kicker">Franquicia Beiked · Antes de abrir el horno</p>
          <h2 className="bk-quiz__title bk-quiz__title--xl" ref={headingRef} tabIndex={-1} id="bk-quiz-title">
            5 preguntas y te abrimos la franquicia.
          </h2>
          <p className="bk-quiz__help">
            Toma menos de un minuto. Al final verificamos tu celular y ves todo: el modelo, la
            inversión y el retorno.
          </p>
          <div className="bk-quiz__row">
            <button
              type="button"
              className="bk-btn bk-btn--yellow"
              onClick={() => {
                track("quiz_start");
                next();
              }}
            >
              Empezar →
            </button>
            <span className="bk-quiz__hint" aria-hidden>
              o pulsa Enter ↵
            </span>
          </div>
        </>
      );
      break;
    case "capital":
      body = choice(
        "capital",
        "¿Cuánto capital líquido puedes demostrar?",
        `En pesos colombianos. La inversión total del Local 40 m² es de ${BEIKED.investment.total}.`,
        CAPITAL_OPTIONS,
      );
      break;
    case "city":
      body = text("city", "¿En qué ciudad quieres abrir tu Beiked?", "Escríbela como la dirías.", "Ej. Medellín");
      break;
    case "age":
      body = text("age", "¿Cuántos años tienes?", "Nos ayuda a conocer a quién hay detrás de cada local.", "Ej. 34");
      break;
    case "timeline":
      body = choice("timeline", "¿Cuándo te gustaría abrir?", "", TIMELINE_OPTIONS);
      break;
    case "role":
      body = choice("role", "¿Cómo te ves en el negocio?", "", ROLE_OPTIONS);
      break;
    case "contact":
      body = (
        <form onSubmit={sendCode} noValidate className="bk-quiz__form">
          <p className="bk-quiz__kicker">5 de 5 · ¡Perfil horneado!</p>
          <h2 className="bk-quiz__title" ref={headingRef} tabIndex={-1} id="bk-quiz-title">
            ¿A quién le entregamos la franquicia?
          </h2>
          <div className="bk-field">
            <label className="bk-label" htmlFor="bk-quiz-name">
              Nombre
            </label>
            <input
              id="bk-quiz-name"
              className="bk-input"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              autoComplete="name"
              placeholder="Tu nombre"
            />
          </div>
          <div className="bk-field">
            <label className="bk-label" htmlFor="bk-quiz-phone">
              Celular
            </label>
            <div className="bk-quiz__phone">
              <select
                className="bk-select bk-quiz__dial"
                value={dial}
                onChange={(e) => setDial(e.target.value)}
                aria-label="Indicativo del país"
              >
                {DIAL.map((d) => (
                  <option key={d.iso} value={d.code}>
                    {d.label}
                  </option>
                ))}
              </select>
              <input
                id="bk-quiz-phone"
                className="bk-input"
                value={number}
                onChange={(e) => {
                  setNumber(e.target.value.replace(/[^\d ]/g, ""));
                  if (error) setError(null);
                }}
                inputMode="tel"
                autoComplete="tel-national"
                placeholder="300 000 0000"
              />
            </div>
          </div>
          <div className="bk-consents">
            <label className="bk-consent">
              <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
              <span>
                He leído y acepto los{" "}
                <a href="/terminos" target="_blank" rel="noopener noreferrer">
                  Términos y Condiciones
                </a>{" "}
                y la{" "}
                <a href="/privacidad" target="_blank" rel="noopener noreferrer">
                  Política de Privacidad
                </a>{" "}
                de Franquicias LATAM.
              </span>
            </label>
            <label className="bk-consent">
              <input type="checkbox" checked={dataOk} onChange={(e) => setDataOk(e.target.checked)} />
              <span>
                Autorizo a Franquicias LATAM y a Beiked a tratar mis datos para contactarme sobre la
                franquicia Beiked, conforme a la Ley 1581 de 2012.
              </span>
            </label>
          </div>
          <button type="submit" className="bk-btn bk-btn--rubine bk-btn--block" disabled={busy}>
            {busy ? "Enviando…" : "Enviarme el código por SMS →"}
          </button>
        </form>
      );
      break;
    case "code":
      body = (
        <form onSubmit={verify} noValidate className="bk-quiz__form">
          <p className="bk-quiz__kicker">Laaa prueba de calidad</p>
          <h2 className="bk-quiz__title" ref={headingRef} tabIndex={-1} id="bk-quiz-title">
            <label htmlFor="bk-quiz-code">Escribe el código que te llegó por SMS.</label>
          </h2>
          <p className="bk-quiz__help">
            Lo enviamos al <b>{phone}</b>.
          </p>
          <input
            ref={inputRef}
            id="bk-quiz-code"
            className="bk-quiz__code"
            value={code}
            onChange={(e) => {
              setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
              if (error) setError(null);
            }}
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="••••••"
            maxLength={6}
            aria-invalid={error ? "true" : undefined}
            aria-describedby={error ? "bk-quiz-err" : undefined}
          />
          <button type="submit" className="bk-btn bk-btn--rubine bk-btn--block" disabled={busy}>
            {busy ? "Verificando…" : "Verificar y abrir la franquicia →"}
          </button>
          <div className="bk-quiz__links">
            <button type="button" onClick={resend} disabled={resendIn > 0 || busy}>
              {resendIn > 0 ? `Reenviar código en ${resendIn} s` : "Reenviar código"}
            </button>
            <button type="button" onClick={() => go("contact")}>
              Cambiar número
            </button>
            <a
              href={`https://wa.me/${BEIKED.contact.whatsapp}?text=${encodeURIComponent(BEIKED.contact.whatsappMessage)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              ¿No te llega? WhatsApp ↗
            </a>
          </div>
        </form>
      );
      break;
    case "done":
      body = (
        <div role="status" aria-live="polite">
          <p className="bk-quiz__kicker">Número verificado</p>
          <h2 className="bk-quiz__title bk-quiz__title--xl" ref={headingRef} tabIndex={-1} id="bk-quiz-title">
            {first ? `¡Listo, ${first}!` : "¡Listo!"} El horno está abierto.
          </h2>
          <p className="bk-quiz__help">
            Ya puedes ver la franquicia completa. El equipo de Franquicias LATAM te va a escribir.
          </p>
          <button type="button" className="bk-btn bk-btn--yellow" onClick={open}>
            Ver la franquicia →
          </button>
        </div>
      );
      break;
  }

  return (
    <main className="bk-quiz" id="quiz">
      <div className="bk-quiz__card" role="dialog" aria-modal="true" aria-labelledby="bk-quiz-title">
        <header className="bk-quiz__top">
          <Image
            src="/beiked/beiked-logo-rubine.png"
            alt="Beiked"
            width={900}
            height={320}
            className="bk-quiz__logo"
            priority
          />
          <div className="bk-quiz__progress" aria-label={`${baked} de ${QUESTIONS.length} respuestas`}>
            {QUESTIONS.map((q, i) => (
              <span key={q} className={`bk-quiz__cookie${i < baked ? " is-baked" : ""}`} aria-hidden>
                <Image src="/beiked/il-cookie-rubine.png" alt="" width={520} height={520} />
              </span>
            ))}
            {cheer && (
              <span key={cheer.id} className="bk-quiz__cheer" aria-hidden>
                +1 🍪 {cheer.text}
              </span>
            )}
          </div>
        </header>

        <div className={`bk-quiz__body bk-quiz__body--${step}`} key={step}>
          <div className={`bk-quiz__art bk-quiz__art--${art.tone}`} aria-hidden>
            <Image src={art.src} alt="" width={art.w} height={art.h} className="bk-quiz__img" priority={step === "intro"} />
          </div>
          <div className="bk-quiz__main">
            {body}
            {error && (
              <p className="bk-quiz__err" id="bk-quiz-err" role="alert">
                {error}
                {error.includes("Reintentar") && (
                  <button type="button" className="bk-quiz__retry" onClick={saveLead} disabled={busy}>
                    Reintentar
                  </button>
                )}
              </p>
            )}
          </div>
        </div>

        <footer className="bk-quiz__foot">
          {idx > 0 && step !== "done" ? (
            <button type="button" className="bk-quiz__back" onClick={back}>
              ← Atrás
            </button>
          ) : (
            <span />
          )}
          <span className="bk-quiz__by">Franquicia presentada por Franquicias LATAM</span>
        </footer>
      </div>
    </main>
  );
}
