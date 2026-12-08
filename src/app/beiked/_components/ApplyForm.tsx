"use client";

import { useState } from "react";
import { BEIKED } from "../data";
import { EMAIL_RE, consentRecord, isPhone, postLead } from "./submitLead";
import { track } from "./track";

type FormState = {
  name: string;
  email: string;
  phone: string;
  city: string;
  investmentRange: string;
  experience: string;
  referral: string;
  terms: boolean;
  data: boolean;
  company: string; // honeypot
};

const EMPTY: FormState = {
  name: "",
  email: "",
  phone: "",
  city: "",
  investmentRange: "",
  experience: "",
  referral: "",
  terms: false,
  data: false,
  company: "",
};

type Errors = Partial<Record<keyof FormState, string>>;

function validate(f: FormState): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = "Cuéntanos tu nombre.";
  if (!EMAIL_RE.test(f.email.trim())) e.email = "Necesitamos un correo válido.";
  if (!isPhone(f.phone)) e.phone = "Un número con indicativo.";
  if (!f.city) e.city = "Elige una ciudad.";
  if (!f.investmentRange) e.investmentRange = "Selecciona tu capital disponible.";
  if (f.experience.trim().length < 10) e.experience = "Cuéntanos un poco más.";
  if (!f.terms) e.terms = "Debes aceptar los términos y la política de privacidad.";
  if (!f.data) e.data = "Necesitamos tu autorización para poder contactarte.";
  return e;
}

/** Full application form — shown once the landing is live. */
export function ApplyForm() {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [started, setStarted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const set =
    (k: keyof FormState) =>
    (ev: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const value =
        ev.target instanceof HTMLInputElement && ev.target.type === "checkbox"
          ? ev.target.checked
          : ev.target.value;
      setForm((p) => ({ ...p, [k]: value }));
      setErrors((p) => (p[k] ? { ...p, [k]: undefined } : p));
      if (!started) {
        setStarted(true);
        track("form_start");
      }
    };

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    setServerError(null);
    const eMap = validate(form);
    setErrors(eMap);
    if (Object.keys(eMap).length > 0) return;
    if (form.company) {
      setDone(true);
      return;
    }

    setLoading(true);
    try {
      const message = [form.referral ? `¿Cómo nos conoció?: ${form.referral}` : "", consentRecord()]
        .filter(Boolean)
        .join("\n\n");

      await postLead({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        country: "Colombia",
        city: form.city,
        cityInterest: form.city,
        investmentRange: form.investmentRange,
        experience: form.experience.trim(),
        message,
        consent: true,
        landingSource: "beiked-landing",
        type: "form",
      });
      track("form_submit_success", { investmentRange: form.investmentRange, city: form.city });
      setDone(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Algo salió mal.";
      track("form_submit_error", { message: msg });
      setServerError(msg);
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="bk-success" role="status" aria-live="polite">
        <span className="bk-success__check" aria-hidden>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2">
            <path d="M4 12l5 5L20 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h3 className="bk-success__title">Aplicación enviada.</h3>
        <p className="bk-success__sub">
          El equipo de Franquicias LATAM revisará tu perfil y te contactará para la conversación
          inicial: perfil, ciudad y capital disponible.
        </p>
      </div>
    );
  }

  const invalid = (k: keyof FormState) => (errors[k] ? "true" : undefined);

  return (
    <form className="bk-form" onSubmit={handleSubmit} noValidate>
      <div className="bk-form__grid">
        <div className="bk-honey" aria-hidden="true">
          <label>
            Empresa
            <input tabIndex={-1} autoComplete="off" value={form.company} onChange={set("company")} />
          </label>
        </div>

        <div className="bk-field">
          <label className="bk-label" htmlFor="bk-name">
            Nombre completo *
          </label>
          <input
            id="bk-name"
            className="bk-input"
            value={form.name}
            onChange={set("name")}
            autoComplete="name"
            aria-invalid={invalid("name")}
            placeholder="Tu nombre"
          />
          {errors.name && <span className="bk-error">{errors.name}</span>}
        </div>

        <div className="bk-field">
          <label className="bk-label" htmlFor="bk-email">
            Correo *
          </label>
          <input
            id="bk-email"
            type="email"
            className="bk-input"
            value={form.email}
            onChange={set("email")}
            autoComplete="email"
            aria-invalid={invalid("email")}
            placeholder="tu@correo.com"
          />
          {errors.email && <span className="bk-error">{errors.email}</span>}
        </div>

        <div className="bk-field">
          <label className="bk-label" htmlFor="bk-phone">
            WhatsApp / teléfono *
          </label>
          <input
            id="bk-phone"
            type="tel"
            className="bk-input"
            value={form.phone}
            onChange={set("phone")}
            autoComplete="tel"
            aria-invalid={invalid("phone")}
            placeholder="+57 300 000 0000"
          />
          {errors.phone && <span className="bk-error">{errors.phone}</span>}
        </div>

        <div className="bk-field">
          <label className="bk-label" htmlFor="bk-city">
            Ciudad de interés *
          </label>
          <select
            id="bk-city"
            className="bk-select"
            value={form.city}
            onChange={set("city")}
            aria-invalid={invalid("city")}
          >
            <option value="">Selecciona…</option>
            {BEIKED.cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          {errors.city && <span className="bk-error">{errors.city}</span>}
        </div>

        <div className="bk-field">
          <label className="bk-label" htmlFor="bk-invest">
            Capital disponible (COP) *
          </label>
          <select
            id="bk-invest"
            className="bk-select"
            value={form.investmentRange}
            onChange={set("investmentRange")}
            aria-invalid={invalid("investmentRange")}
          >
            <option value="">Selecciona…</option>
            {BEIKED.investmentRanges.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          {errors.investmentRange && <span className="bk-error">{errors.investmentRange}</span>}
        </div>

        <div className="bk-field">
          <label className="bk-label" htmlFor="bk-ref">
            ¿Cómo nos conociste?
          </label>
          <select id="bk-ref" className="bk-select" value={form.referral} onChange={set("referral")}>
            <option value="">Selecciona…</option>
            {BEIKED.referralOptions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div className="bk-field bk-field--full">
          <label className="bk-label" htmlFor="bk-exp">
            Tu experiencia en negocios *
          </label>
          <textarea
            id="bk-exp"
            className="bk-textarea"
            value={form.experience}
            onChange={set("experience")}
            aria-invalid={invalid("experience")}
            placeholder="Negocios que has operado, sector, equipo a cargo y por qué Beiked."
          />
          {errors.experience && <span className="bk-error">{errors.experience}</span>}
        </div>

        <div className="bk-consents bk-field--full">
          <label className="bk-consent">
            <input type="checkbox" checked={form.terms} onChange={set("terms")} aria-invalid={invalid("terms")} />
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
          {errors.terms && <span className="bk-error">{errors.terms}</span>}
          <label className="bk-consent">
            <input type="checkbox" checked={form.data} onChange={set("data")} aria-invalid={invalid("data")} />
            <span>
              Autorizo de manera previa, expresa e informada a Franquicias LATAM y a Beiked a tratar
              mis datos para evaluar mi aplicación y contactarme sobre la franquicia Beiked, conforme
              a la Ley 1581 de 2012.
            </span>
          </label>
          {errors.data && <span className="bk-error">{errors.data}</span>}
        </div>

        {serverError && (
          <div className="bk-formfail bk-field--full" role="alert">
            {serverError}
          </div>
        )}

        <div className="bk-field--full">
          <button type="submit" className="bk-btn bk-btn--yellow bk-btn--block" disabled={loading}>
            {loading ? "Enviando…" : "Enviar mi aplicación →"}
          </button>
        </div>
        <p className="bk-formnote bk-field--full">
          Tu aplicación llega al equipo de Franquicias LATAM, que la califica y la presenta a Beiked.
        </p>
      </div>
    </form>
  );
}
