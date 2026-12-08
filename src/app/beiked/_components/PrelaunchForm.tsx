"use client";

import { useState } from "react";
import { BEIKED } from "../data";
import { EMAIL_RE, consentRecord, isPhone, postLead } from "./submitLead";
import { track } from "./track";

type FormState = {
  name: string;
  email: string;
  phone: string;
  terms: boolean;
  data: boolean;
  company: string; // honeypot
};

const EMPTY: FormState = { name: "", email: "", phone: "", terms: false, data: false, company: "" };

type Errors = Partial<Record<keyof FormState, string>>;

function validate(f: FormState): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = "Cuéntanos tu nombre.";
  if (!EMAIL_RE.test(f.email.trim())) e.email = "Necesitamos un correo válido.";
  if (!isPhone(f.phone)) e.phone = "Un número con indicativo, por ejemplo +57 300 000 0000.";
  if (!f.terms) e.terms = "Debes aceptar los términos y la política de privacidad.";
  if (!f.data) e.data = "Necesitamos tu autorización para poder escribirte.";
  return e;
}

/**
 * Pre-launch waitlist: name, email, phone and the two consents. Nothing is sent
 * until both boxes are ticked. Posts to the platform's lead endpoint tagged as
 * `beiked-prelaunch`, so the list is ready to work on drop day.
 */
export function PrelaunchForm() {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [started, setStarted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const set = (k: keyof FormState) => (ev: React.ChangeEvent<HTMLInputElement>) => {
    const value = ev.target.type === "checkbox" ? ev.target.checked : ev.target.value;
    setForm((p) => ({ ...p, [k]: value }));
    setErrors((p) => (p[k] ? { ...p, [k]: undefined } : p));
    if (!started) {
      setStarted(true);
      track("prelaunch_start");
    }
  };

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    setServerError(null);
    const eMap = validate(form);
    setErrors(eMap);
    if (Object.keys(eMap).length > 0) return;
    if (form.company) {
      // Honeypot tripped: look successful, send nothing.
      setDone(true);
      return;
    }

    setLoading(true);
    try {
      await postLead({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        investmentRange: "",
        message: `Prelanzamiento Beiked: lista de espera para el drop público ${BEIKED.launch.dropLabel}. ${consentRecord()}`,
        consent: true,
        landingSource: "beiked-prelaunch",
        sourceType: "franchise_prelaunch",
        type: "prelaunch",
      });
      track("prelaunch_signup");
      setDone(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Algo salió mal.";
      track("prelaunch_error", { message: msg });
      setServerError(msg);
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    const first = form.name.trim().split(/\s+/)[0];
    return (
      <div className="bk-gate-ok" role="status" aria-live="polite">
        <span className="bk-gate-ok__check" aria-hidden>
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4">
            <path d="M4 12l5 5L20 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h2 className="bk-gate-ok__title">{first ? `¡Listo, ${first}!` : "¡Listo!"} Ya estás en la lista.</h2>
        <p className="bk-gate-ok__sub">
          Te mantendremos al tanto. Vas a ser de los primeros en enterarte cuando la franquicia Beiked
          abra al público el {BEIKED.launch.dropLabel}.
        </p>
        <div className="bk-gate-ok__links">
          <a href={BEIKED.social.instagram} target="_blank" rel="noopener noreferrer">
            Instagram @_beiked ↗
          </a>
          <a href={BEIKED.social.tiktok} target="_blank" rel="noopener noreferrer">
            TikTok @_beiked ↗
          </a>
        </div>
      </div>
    );
  }

  const invalid = (k: keyof FormState) => (errors[k] ? "true" : undefined);
  const describe = (k: keyof FormState) => (errors[k] ? `bk-pre-${k}-err` : undefined);

  return (
    <form className="bk-gate-form" onSubmit={handleSubmit} noValidate>
      <h2 className="bk-gate-form__title" id="bk-gate-form-title">
        Sé de los primeros en enterarte.
      </h2>
      <p className="bk-gate-form__sub">Déjanos tus datos y te avisamos antes del drop.</p>

      {/* honeypot */}
      <div className="bk-honey" aria-hidden="true">
        <label>
          Empresa
          <input tabIndex={-1} autoComplete="off" value={form.company} onChange={set("company")} />
        </label>
      </div>

      <div className="bk-field">
        <label className="bk-label" htmlFor="bk-pre-name">
          Nombre
        </label>
        <input
          id="bk-pre-name"
          className="bk-input"
          value={form.name}
          onChange={set("name")}
          autoComplete="name"
          placeholder="Tu nombre"
          aria-invalid={invalid("name")}
          aria-describedby={describe("name")}
        />
        {errors.name && (
          <span className="bk-error" id="bk-pre-name-err">
            {errors.name}
          </span>
        )}
      </div>

      <div className="bk-field">
        <label className="bk-label" htmlFor="bk-pre-email">
          Correo
        </label>
        <input
          id="bk-pre-email"
          type="email"
          inputMode="email"
          className="bk-input"
          value={form.email}
          onChange={set("email")}
          autoComplete="email"
          placeholder="tu@correo.com"
          aria-invalid={invalid("email")}
          aria-describedby={describe("email")}
        />
        {errors.email && (
          <span className="bk-error" id="bk-pre-email-err">
            {errors.email}
          </span>
        )}
      </div>

      <div className="bk-field">
        <label className="bk-label" htmlFor="bk-pre-phone">
          WhatsApp / teléfono
        </label>
        <input
          id="bk-pre-phone"
          type="tel"
          inputMode="tel"
          className="bk-input"
          value={form.phone}
          onChange={set("phone")}
          autoComplete="tel"
          placeholder="+57 300 000 0000"
          aria-invalid={invalid("phone")}
          aria-describedby={describe("phone")}
        />
        {errors.phone && (
          <span className="bk-error" id="bk-pre-phone-err">
            {errors.phone}
          </span>
        )}
      </div>

      <div className="bk-consents">
        <label className="bk-consent">
          <input
            type="checkbox"
            checked={form.terms}
            onChange={set("terms")}
            aria-invalid={invalid("terms")}
            aria-describedby={describe("terms")}
          />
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
        {errors.terms && (
          <span className="bk-error" id="bk-pre-terms-err">
            {errors.terms}
          </span>
        )}

        <label className="bk-consent">
          <input
            type="checkbox"
            checked={form.data}
            onChange={set("data")}
            aria-invalid={invalid("data")}
            aria-describedby={describe("data")}
          />
          <span>
            Autorizo de manera previa, expresa e informada a Franquicias LATAM y a Beiked a tratar mi
            nombre, correo y teléfono para contactarme sobre la franquicia Beiked, conforme a la Ley
            1581 de 2012.
          </span>
        </label>
        {errors.data && (
          <span className="bk-error" id="bk-pre-data-err">
            {errors.data}
          </span>
        )}
      </div>

      {serverError && (
        <div className="bk-formfail" role="alert">
          {serverError}
        </div>
      )}

      <button type="submit" className="bk-btn bk-btn--rubine bk-btn--block" disabled={loading}>
        {loading ? "Enviando…" : "Quiero ser de los primeros →"}
      </button>

      <p className="bk-gate-form__note">
        Responsable del tratamiento: Franquicias LATAM. Puedes conocer, actualizar, rectificar o
        suprimir tus datos y revocar esta autorización escribiendo a{" "}
        <a href="mailto:datos@franquiciaslatam.co">datos@franquiciaslatam.co</a>.
      </p>
    </form>
  );
}
