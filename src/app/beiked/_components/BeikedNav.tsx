"use client";

import { useState } from "react";
import Image from "next/image";

const LINKS = [
  { href: "#marca", label: "La marca" },
  { href: "#fundadora", label: "Fundadora" },
  { href: "#prensa", label: "Prensa" },
  { href: "#formato", label: "Formato" },
  { href: "#recorrido", label: "Recorrido" },
  { href: "#inversion", label: "Inversión" },
  { href: "#agenda", label: "Agenda" },
];

export function BeikedNav() {
  const [open, setOpen] = useState(false);

  const go = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    const el = document.querySelector(href);
    if (el) {
      e.preventDefault();
      const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      setOpen(false);
    }
  };

  return (
    <nav className={`bk-nav ${open ? "bk-nav--open" : ""}`} aria-label="Navegación Beiked">
      <div className="bk-container">
        <div className="bk-nav__inner">
          <a href="#top" className="bk-nav__brand" onClick={(e) => go(e, "#top")}>
            <Image
              src="/beiked/beiked-logo-rubine.png"
              alt="Beiked"
              width={900}
              height={320}
              className="bk-nav__logo"
              priority
            />
            <span className="bk-nav__endorse">
              Franquicia presentada por
              <br />
              Franquicias LATAM
            </span>
          </a>

          <div className="bk-nav__links">
            {LINKS.map((l) => (
              <a key={l.href} href={l.href} className="bk-nav__link" onClick={(e) => go(e, l.href)}>
                {l.label}
              </a>
            ))}
            <a href="#aplica" className="bk-btn bk-btn--rubine bk-btn--sm" onClick={(e) => go(e, "#aplica")}>
              Aplica
            </a>
          </div>

          <button
            className="bk-nav__burger"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              {open ? (
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              ) : (
                <>
                  <path d="M3 7h18" strokeLinecap="round" />
                  <path d="M3 12h18" strokeLinecap="round" />
                  <path d="M3 17h18" strokeLinecap="round" />
                </>
              )}
            </svg>
          </button>
        </div>

        <div className="bk-nav__mobile">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={(e) => go(e, l.href)}>
              {l.label}
            </a>
          ))}
          <a href="#aplica" onClick={(e) => go(e, "#aplica")} className="bk-nav__mobile-cta">
            Aplica a la franquicia →
          </a>
        </div>
      </div>
    </nav>
  );
}
