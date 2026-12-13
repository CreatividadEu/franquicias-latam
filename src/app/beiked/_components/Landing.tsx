import Image from "next/image";
import { BEIKED } from "../data";
import { ApplyForm } from "./ApplyForm";
import { BeikedNav } from "./BeikedNav";
import { CtaLink } from "./CtaLink";
import { Faqs } from "./Faqs";
import { CalendlyEmbed } from "./CalendlyEmbed";
import { HeroLoop } from "./HeroLoop";
import { Reveal } from "./Reveal";
import { TikTokCard } from "./TikTokCard";
import { VerifiedBadge } from "./VerifiedBadge";
import { YouTubeCard } from "./YouTubeCard";

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="bk-eyebrow">{children}</p>;
}

function Check() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" aria-hidden>
      <path d="M4 12l5 5L20 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * The full Beiked franchise landing. Rendered as-is when the launch is live,
 * and as the blurred, inert backdrop of the gate during pre-launch
 * (`gated`): there the sticky nav is dropped, since nothing is navigable.
 */
export function Landing({ gated = false }: { gated?: boolean }) {
  const c = BEIKED;
  return (
    <>
      {!gated && <BeikedNav />}

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <header id="top" className="bk-hero">
        <HeroLoop still={gated} />
        <div className="bk-hero__shade" aria-hidden />
        <div className="bk-container bk-hero__grid">
          <div className="bk-hero__copy">
            <Reveal>
              <Eyebrow>{c.hero.eyebrow}</Eyebrow>
            </Reveal>
            <Reveal delay={80}>
              <h1 className="bk-h-hero">{c.hero.headline}</h1>
            </Reveal>
            <Reveal delay={160}>
              <p className="bk-hero__sub">{c.hero.subhead}</p>
            </Reveal>
            <Reveal delay={220}>
              <div className="bk-hero__actions">
                <CtaLink href="#aplica" className="bk-btn bk-btn--yellow" label="hero_primary">
                  {c.hero.primaryCta} →
                </CtaLink>
                <CtaLink href="#formato" className="bk-btn bk-btn--ghost" label="hero_secondary">
                  {c.hero.secondaryCta} ↓
                </CtaLink>
              </div>
            </Reveal>
            <Reveal delay={300}>
              <div className="bk-hero__trust">
                <VerifiedBadge />
                <span>Una oportunidad de franquicia presentada por Franquicias&nbsp;LATAM</span>
              </div>
            </Reveal>
          </div>
          <Image
            src="/beiked/stk-good-vibes.png"
            alt="Sticker de marca: Good vibes, great bites"
            width={520}
            height={462}
            className="bk-hero__sticker"
          />
        </div>
        <div className="bk-container">
          <Reveal delay={120}>
            <ul className="bk-hero__stats">
              {c.hero.stats.map((s) => (
                <li className="bk-stat" key={s.label}>
                  <span className="bk-stat__v">{s.value}</span>
                  <span className="bk-stat__l">{s.label}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </header>

      {/* ── VERIFICACIÓN (Franquicias LATAM seam) ────────────────────────── */}
      <section className="bk-section bk-fl-band" aria-label="Verificación de Franquicias LATAM">
        <div className="bk-container">
          <div className="bk-fl-band__grid">
            <div>
              <Reveal>
                <span className="bk-fl-eyebrow">
                  <Check />
                  Franquicia Verificada
                </span>
              </Reveal>
              <Reveal delay={60}>
                <h2 className="bk-fl-band__title">
                  Una oportunidad <span>verificada</span> por Franquicias LATAM.
                </h2>
              </Reveal>
              <Reveal delay={120}>
                <p className="bk-fl-band__sub">
                  Franquicias LATAM construyó el modelo de franquicia de Beiked sobre el estado de
                  resultados real de cada punto y lo respalda ante inversionistas de la región.
                </p>
              </Reveal>
              <div className="bk-fl-points">
                {[
                  "Modelo financiero construido sobre ventas reales de abril a septiembre de 2026.",
                  "Marca con operación propia, planta y track record verificable.",
                  "Tu aplicación la califica el equipo de Franquicias LATAM.",
                ].map((p, i) => (
                  <Reveal as="div" key={p} delay={140 + i * 60}>
                    <div className="bk-fl-point">
                      <span className="bk-fl-point__ic">
                        <Check />
                      </span>
                      <span>{p}</span>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
            <Reveal delay={100}>
              <div className="bk-fl-band__seal">
                <Image
                  src="/beiked/fl-verified.png"
                  alt="Sello Franquicia Verificada por Franquicias LATAM"
                  width={960}
                  height={539}
                />
                <div className="bk-fl-band__issuer">
                  <Image src="/beiked/fl-logo.png" alt="Franquicias LATAM" width={640} height={360} />
                  <span>· Sello de verificación</span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── LA MARCA ─────────────────────────────────────────────────────── */}
      <section id="marca" className="bk-section bk-bg-paper">
        <div className="bk-container">
          <div className="bk-grid-2">
            <div>
              <Reveal>
                <Eyebrow>{c.brand.eyebrow}</Eyebrow>
              </Reveal>
              <Reveal delay={60}>
                <h2 className="bk-h-sec">{c.brand.title}</h2>
              </Reveal>
              <Reveal delay={120}>
                <p className="bk-lead">{c.brand.body}</p>
              </Reveal>
              <Reveal delay={160}>
                <p className="bk-namenote">{c.brand.nameNote}</p>
              </Reveal>
              <div className="bk-timeline">
                {c.brand.timeline.map((t, i) => (
                  <Reveal key={t.year} delay={i * 70}>
                    <div className="bk-tl">
                      <span className="bk-tl__year">{t.year}</span>
                      <span className="bk-tl__text">{t.text}</span>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
            <div className="bk-brand__side">
              <Reveal>
                <div className="bk-card bk-card--rubine bk-beststore">
                  <span className="bk-beststore__v">{c.brand.bestStore.value}</span>
                  <span className="bk-beststore__l">{c.brand.bestStore.label}</span>
                </div>
              </Reveal>
              <Reveal delay={80}>
                <div className="bk-card bk-stores">
                  <p className="bk-card__k">Dónde estamos hoy · Bogotá</p>
                  <ul>
                    {c.brand.stores.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
              </Reveal>
              <Reveal delay={140}>
                <div className="bk-photo bk-brand__photo">
                  <Image
                    src="/beiked/galletas-caja.jpg"
                    alt="Galletas Beiked partidas y apiladas, rellenas de queso crema y caramelo, junto a la caja rosada de la marca"
                    width={1000}
                    height={1250}
                    sizes="(max-width: 900px) 90vw, 520px"
                  />
                  <Image
                    src="/beiked/stk-cool-kids.png"
                    alt="Sticker de marca: Cool kids eat Beiked"
                    width={520}
                    height={462}
                    className="bk-photo__sticker"
                  />
                </div>
              </Reveal>
            </div>
          </div>
          <Reveal>
            <p className="bk-pull">{c.brand.closing}</p>
          </Reveal>
        </div>
      </section>

      {/* ── LA FUNDADORA ─────────────────────────────────────────────────── */}
      <section id="fundadora" className="bk-section bk-bg-yellow">
        <div className="bk-container">
          <div className="bk-grid-2 bk-grid-2--media bk-founder">
            <Reveal>
              <div className="bk-photo bk-photo--tilt bk-founder__photo">
                <Image
                  src={c.founder.photo.src}
                  alt={c.founder.photo.alt}
                  width={c.founder.photo.width}
                  height={c.founder.photo.height}
                  sizes="(max-width: 900px) 90vw, 440px"
                />
                <Image
                  src="/beiked/stk-heart.png"
                  alt=""
                  aria-hidden
                  width={560}
                  height={420}
                  className="bk-photo__sticker"
                />
              </div>
            </Reveal>
            <div>
              <Reveal>
                <Eyebrow>{c.founder.eyebrow}</Eyebrow>
              </Reveal>
              <Reveal delay={60}>
                <h2 className="bk-h-sec">{c.founder.title}</h2>
              </Reveal>
              <Reveal delay={100}>
                <p className="bk-founder__name">
                  <b>{c.founder.name}</b> · {c.founder.role}
                </p>
              </Reveal>
              {c.founder.bio.map((p, i) => (
                <Reveal key={i} delay={140 + i * 50}>
                  <p className="bk-founder__bio">{p}</p>
                </Reveal>
              ))}
              <Reveal delay={260}>
                <div className="bk-collabs bk-founder__collabs">
                  <span className="bk-collabs__k">Colaboraciones de marca</span>
                  {c.collabs.map((x) => (
                    <span className="bk-chip" key={x}>
                      {x}
                    </span>
                  ))}
                </div>
              </Reveal>
              <Reveal delay={300}>
                <div className="bk-founder__facts">
                  {c.founder.facts.map((f) => (
                    <div key={f.label} className="bk-founder__fact">
                      <span className="bk-founder__fv">{f.value}</span>
                      <span className="bk-founder__fl">{f.label}</span>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>
          </div>

          <div className="bk-grid-2 bk-founder__media">
            <Reveal>
              <YouTubeCard
                id={c.founder.video.id}
                kicker={c.founder.video.kicker}
                title={c.founder.video.title}
                source={c.founder.video.source}
              />
            </Reveal>
            <Reveal delay={100}>
              <div>
                <p className="bk-card__k bk-founder__pk">En prensa</p>
                <div className="bk-press bk-press--stack">
                  {c.press.map((p) => (
                    <a
                      className="bk-press__item"
                      key={p.outlet}
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span className="bk-press__q">«{p.quote}»</span>
                      <span className="bk-press__o">
                        {p.outlet}
                        {p.date ? ` · ${p.date}` : ""} ↗
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── AUDIENCIA · VIDEOS ───────────────────────────────────────────── */}
      <section id="videos" className="bk-section bk-bg-pink">
        <div className="bk-container">
          <div className="bk-sec-head">
            <div>
              <Reveal>
                <Eyebrow>{c.videos.eyebrow}</Eyebrow>
              </Reveal>
              <Reveal delay={60}>
                <h2 className="bk-h-sec">{c.videos.title}</h2>
              </Reveal>
              <Reveal delay={120}>
                <p className="bk-lead">{c.videos.body}</p>
              </Reveal>
            </div>
            <Reveal delay={160}>
              <div className="bk-sec-head__actions">
                <CtaLink
                  href={c.social.tiktok}
                  className="bk-btn bk-btn--ink"
                  label="social_tiktok"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  TikTok @_beiked ↗
                </CtaLink>
                <CtaLink
                  href={c.social.instagram}
                  className="bk-btn bk-btn--ghost-ink"
                  label="social_instagram"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Instagram @_beiked ↗
                </CtaLink>
              </div>
            </Reveal>
          </div>

          <div className="bk-tt-grid">
            {c.videos.items.map((v, i) => (
              <Reveal as="div" key={v.id} delay={i * 70}>
                <TikTokCard id={v.id} kicker={v.kicker} title={v.title} tone={v.tone} handle="_beiked" />
              </Reveal>
            ))}
          </div>

        </div>
      </section>

      {/* ── PRODUCTO ─────────────────────────────────────────────────────── */}
      <section id="producto" className="bk-section bk-bg-paper">
        <div className="bk-container">
          <div className="bk-grid-2 bk-grid-2--media">
            <Reveal>
              <div className="bk-photo bk-photo--tilt">
                <Image
                  src={c.product.photo.src}
                  alt={c.product.photo.alt}
                  width={c.product.photo.width}
                  height={c.product.photo.height}
                  sizes="(max-width: 900px) 90vw, 440px"
                />
                <Image
                  src="/beiked/stk-take-your-pick.png"
                  alt="Sticker de marca: Take your pick"
                  width={460}
                  height={449}
                  className="bk-photo__sticker"
                />
              </div>
            </Reveal>
            <div>
              <Reveal>
                <Eyebrow>{c.product.eyebrow}</Eyebrow>
              </Reveal>
              <Reveal delay={60}>
                <h2 className="bk-h-sec">{c.product.title}</h2>
              </Reveal>
              <Reveal delay={120}>
                <p className="bk-lead">{c.product.body}</p>
              </Reveal>
              <Reveal delay={160}>
                <div className="bk-prices">
                  <div className="bk-price bk-price--main">
                    <span className="bk-price__v">{c.product.price.value}</span>
                    <span className="bk-price__l">{c.product.price.label}</span>
                  </div>
                  <div className="bk-price">
                    <span className="bk-price__v">{c.product.priceHealthy.value}</span>
                    <span className="bk-price__l">{c.product.priceHealthy.label}</span>
                  </div>
                </div>
              </Reveal>
              <Reveal delay={200}>
                <p className="bk-chips__k">Sabores de línea</p>
                <div className="bk-chips">
                  {c.product.lineFlavors.map((f) => (
                    <span className="bk-chip" key={f}>
                      {f}
                    </span>
                  ))}
                </div>
                <p className="bk-chips__k">De temporada</p>
                <div className="bk-chips">
                  {c.product.seasonalFlavors.map((f) => (
                    <span className="bk-chip bk-chip--yellow" key={f}>
                      {f}
                    </span>
                  ))}
                </div>
                <p className="bk-note">{c.product.rotation}</p>
              </Reveal>
            </div>
          </div>
          <div className="bk-gallery">
            {c.product.gallery.map((g, i) => (
              <Reveal key={g.src} delay={i * 80}>
                <figure className={`bk-photo bk-gallery__item bk-gallery__item--${i + 1}`}>
                  <Image src={g.src} alt={g.alt} width={1000} height={1000} sizes="(max-width: 640px) 72vw, (max-width: 1000px) 45vw, 280px" />
                  <figcaption className="bk-gallery__cap">{g.caption}</figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
          <div className="bk-extras">
            {c.product.extras.map((x, i) => (
              <Reveal key={x.title} delay={i * 80}>
                <div className={`bk-card ${i === 0 ? "bk-card--pink" : "bk-card--yellow"}`}>
                  <h3 className="bk-card__t">{x.title}</h3>
                  <p>{x.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── FORMATO ──────────────────────────────────────────────────────── */}
      <section id="formato" className="bk-section bk-bg-rubine">
        <Image
          src="/beiked/il-baker-white.png"
          alt=""
          aria-hidden
          width={760}
          height={831}
          className="bk-deco bk-deco--baker"
        />
        <div className="bk-container">
          <Reveal>
            <Eyebrow>{c.format.eyebrow}</Eyebrow>
          </Reveal>
          <Reveal delay={60}>
            <p className="bk-tag">{c.format.tag}</p>
            <h2 className="bk-h-sec bk-h-sec--xl">{c.format.title}</h2>
          </Reveal>
          <Reveal delay={120}>
            <p className="bk-lead">{c.format.body}</p>
          </Reveal>

          <div className="bk-steps">
            {c.format.steps.map((s, i) => (
              <Reveal key={s.n} delay={i * 80}>
                <div className="bk-card bk-step">
                  <span className="bk-step__n">{s.n}</span>
                  <h3 className="bk-card__t">{s.title}</h3>
                  <p>{s.body}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="bk-grid-2 bk-format__bottom">
            <Reveal>
              <div className="bk-sheet">
                <p className="bk-sheet__k">Ficha de operación</p>
                {c.format.sheet.map(([k, v]) => (
                  <div className="bk-sheet__row" key={k}>
                    <span>{k}</span>
                    <span>{v}</span>
                  </div>
                ))}
              </div>
            </Reveal>
            <Reveal delay={100}>
              <div className="bk-why">
                <div className="bk-photo">
                  <Image
                    src="/beiked/vitrina-pistacho.jpg"
                    alt="Vitrina de gelato del local Beiked, con la bandeja de pistacho al frente"
                    width={1000}
                    height={1000}
                    sizes="(max-width: 900px) 90vw, 420px"
                  />
                </div>
                <p className="bk-why__t">{c.format.why}</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── INVERSIÓN ────────────────────────────────────────────────────── */}
      <section id="inversion" className="bk-section bk-bg-paper">
        <div className="bk-container">
          <div className="bk-grid-2">
            <div>
              <Reveal>
                <Eyebrow>
                  {c.investment.eyebrow} · {c.investment.unit}
                </Eyebrow>
              </Reveal>
              <Reveal delay={60}>
                <p className="bk-mega">{c.investment.total}</p>
                <p className="bk-lead bk-lead--tight">{c.investment.totalLabel}</p>
                <p className="bk-note">{c.investment.perM2}</p>
              </Reveal>
              <div className="bk-conds">
                {c.investment.conditions.map((r, i) => (
                  <Reveal key={r.k} delay={i * 60}>
                    <div className="bk-cond">
                      <span className="bk-cond__k">{r.k}</span>
                      <span className="bk-cond__v">{r.v}</span>
                      <span className="bk-cond__n">{r.note}</span>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
            <Reveal delay={100}>
              <div className="bk-card bk-breakdown">
                <p className="bk-card__k">Desglose · millones de pesos</p>
                {c.investment.breakdown.map(([k, v]) => (
                  <div className="bk-breakdown__row" key={k}>
                    <span>{k}</span>
                    <span>{v}</span>
                  </div>
                ))}
                <div className="bk-breakdown__row bk-breakdown__row--total">
                  <span>Total</span>
                  <span>{c.investment.breakdownTotal}</span>
                </div>
              </div>
            </Reveal>
          </div>
          <div className="bk-breakeven">
            {c.investment.breakeven.map((b, i) => (
              <Reveal key={b.value} delay={i * 80}>
                <div className={`bk-card ${i === 0 ? "bk-card--yellow" : "bk-card--pink"}`}>
                  <span className="bk-big">{b.value}</span>
                  <p>{b.label}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── RETORNO ──────────────────────────────────────────────────────── */}
      <section id="retorno" className="bk-section bk-bg-ink">
        <div className="bk-container">
          <Reveal>
            <Eyebrow>
              {c.returns.eyebrow} · {c.returns.unit}
            </Eyebrow>
          </Reveal>
          <Reveal delay={60}>
            <h2 className="bk-h-sec bk-h-sec--xl">{c.returns.title}</h2>
          </Reveal>
          <Reveal delay={120}>
            <p className="bk-lead">{c.returns.body}</p>
          </Reveal>

          <Reveal delay={140}>
            <p className="bk-legend">{c.returns.kpiLegend}</p>
            <div className="bk-kpis">
              {c.returns.kpis.map((k) => (
                <div className="bk-kpi" key={k.k}>
                  <span className="bk-kpi__k">{k.k}</span>
                  <span className="bk-kpi__v">{k.v}</span>
                  <span className="bk-kpi__n">{k.note}</span>
                </div>
              ))}
            </div>
          </Reveal>

          <div className="bk-grid-2 bk-returns__grid">
            <Reveal>
              <div className="bk-table" role="table" aria-label="Escenarios del mes estabilizado">
                <div className="bk-table__row bk-table__row--head" role="row">
                  {c.returns.scenarios.head.map((h) => (
                    <span role="columnheader" key={h}>
                      {h}
                    </span>
                  ))}
                </div>
                {c.returns.scenarios.rows.map(([k, a, b]) => (
                  <div className="bk-table__row" role="row" key={k}>
                    <span role="cell">{k}</span>
                    <span role="cell">{a}</span>
                    <span role="cell">{b}</span>
                  </div>
                ))}
              </div>
              <p className="bk-note bk-note--dark">{c.returns.context}</p>
            </Reveal>

            <Reveal delay={100}>
              <div className="bk-bars">
                <p className="bk-bars__t">{c.returns.cookies.title}</p>
                {c.returns.cookies.bars.map((b) => (
                  <div className={`bk-bar bk-bar--${b.kind}`} key={b.label}>
                    <span className="bk-bar__l">{b.label}</span>
                    <span className="bk-bar__track">
                      <span
                        className="bk-bar__fill"
                        style={{ width: `${Math.round((b.value / c.returns.cookies.max) * 100)}%` }}
                      />
                    </span>
                    <span className="bk-bar__v">{b.value}</span>
                  </div>
                ))}
                <p className="bk-note bk-note--dark">{c.returns.cookies.note}</p>
              </div>
            </Reveal>
          </div>

          <div className="bk-grid-2 bk-returns__grid">
            <Reveal>
              <div className="bk-card bk-card--yellow bk-safety">
                <span className="bk-big">{c.returns.safety.value}</span>
                <p>{c.returns.safety.label}</p>
              </div>
            </Reveal>
            <Reveal delay={100}>
              <div className="bk-ramp">
                <p className="bk-bars__t">{c.returns.ramp.title}</p>
                <div className="bk-ramp__bars">
                  {c.returns.ramp.months.map((pct, i) => (
                    <div className="bk-ramp__col" key={i}>
                      <span className="bk-ramp__v">{pct}%</span>
                      <span className="bk-ramp__bar" style={{ height: `${pct}%` }} />
                      <span className="bk-ramp__m">
                        Mes {i + 1}
                        {i === 5 ? "+" : ""}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="bk-note bk-note--dark">{c.returns.ramp.note}</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── MERCADOS ─────────────────────────────────────────────────────── */}
      <section id="mercados" className="bk-section bk-bg-yellow">
        <div className="bk-container">
          <div className="bk-grid-2">
            <div>
              <Reveal>
                <Eyebrow>{c.markets.eyebrow}</Eyebrow>
              </Reveal>
              <Reveal delay={60}>
                <h2 className="bk-h-sec">{c.markets.title}</h2>
              </Reveal>
              <Reveal delay={120}>
                <p className="bk-lead">{c.markets.body}</p>
              </Reveal>
            </div>
            <div className="bk-markets">
              {c.markets.groups.map((g, i) => (
                <Reveal key={g.tag} delay={i * 90}>
                  <div className="bk-card bk-market">
                    <p className="bk-card__k">{g.tag}</p>
                    <div className="bk-market__cities">
                      {g.cities.map((city) => (
                        <span key={city}>{city}</span>
                      ))}
                    </div>
                    <p>{g.note}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── SOPORTE Y PROCESO ────────────────────────────────────────────── */}
      <section id="soporte" className="bk-section bk-bg-paper">
        <div className="bk-container">
          <Reveal>
            <Eyebrow>{c.support.eyebrow}</Eyebrow>
          </Reveal>
          <Reveal delay={60}>
            <h2 className="bk-h-sec bk-h-sec--wide">{c.support.title}</h2>
          </Reveal>
          <div className="bk-support">
            {c.support.items.map((s, i) => (
              <Reveal key={s.title} delay={i * 70}>
                <div className="bk-card bk-support__item">
                  <h3 className="bk-card__t">{s.title}</h3>
                  <p>{s.body}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal>
            <p className="bk-process__k">{c.support.processTitle}</p>
          </Reveal>
          <ol className="bk-process">
            {c.support.process.map((p, i) => (
              <Reveal as="li" key={p.n} delay={i * 70}>
                <div className="bk-process__step">
                  <span className="bk-process__n">{p.n}</span>
                  <h3>{p.title}</h3>
                  <p>{p.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ── AGENDA UNA LLAMADA ───────────────────────────────────────────── */}
      <section id="agenda" className="bk-section bk-bg-ink">
        <div className="bk-container">
          <div className="bk-grid-2 bk-booking">
            <div>
              <Reveal>
                <Eyebrow>{c.booking.eyebrow}</Eyebrow>
              </Reveal>
              <Reveal delay={60}>
                <h2 className="bk-h-sec">{c.booking.title}</h2>
              </Reveal>
              <Reveal delay={120}>
                <p className="bk-lead">{c.booking.body}</p>
              </Reveal>
              <ul className="bk-booking__points">
                {c.booking.points.map((p, i) => (
                  <Reveal as="li" key={p} delay={160 + i * 60} className="bk-booking__point">
                    <span className="bk-booking__ic">
                      <Check />
                    </span>
                    <span>{p}</span>
                  </Reveal>
                ))}
              </ul>
              <Reveal delay={340}>
                <CtaLink
                  href={`https://wa.me/${c.contact.whatsapp}?text=${encodeURIComponent(c.contact.whatsappMessage)}`}
                  className="bk-btn bk-btn--wa"
                  label="booking_whatsapp"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {c.booking.whatsappCta} ↗
                </CtaLink>
              </Reveal>
            </div>
            <Reveal delay={100}>
              <CalendlyEmbed url={c.contact.calendly} gated={gated} />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────────────────── */}
      <section className="bk-section bk-bg-pink">
        <div className="bk-container bk-container--narrow">
          <Reveal>
            <Eyebrow>Preguntas frecuentes</Eyebrow>
          </Reveal>
          <Reveal delay={60}>
            <h2 className="bk-h-sec">Lo que todo inversionista pregunta.</h2>
          </Reveal>
          <Faqs items={c.faqs} />
          <p className="bk-disclaimer">{c.disclaimer}</p>
        </div>
      </section>

      {/* ── APLICACIÓN ───────────────────────────────────────────────────── */}
      <section id="aplica" className="bk-section bk-bg-rubine">
        <div className="bk-container bk-container--narrow">
          <Reveal>
            <Eyebrow>Aplica a la franquicia</Eyebrow>
          </Reveal>
          <Reveal delay={60}>
            <h2 className="bk-h-sec bk-h-sec--xl">¿Hablamos?</h2>
          </Reveal>
          <Reveal delay={120}>
            <p className="bk-lead">
              Cuéntanos quién eres, en qué ciudad quieres abrir y con qué capital cuentas. Si el
              perfil encaja, el equipo de Franquicias LATAM te contacta para la conversación inicial.
            </p>
          </Reveal>
          <Reveal delay={160}>
            <ApplyForm />
          </Reveal>
        </div>
      </section>

      {/* ── FOOTER (co-brand band) ───────────────────────────────────────── */}
      <footer className="bk-footer">
        <div className="bk-container">
          <div className="bk-footer__top">
            <div className="bk-footer__brand">
              <Image
                src="/beiked/beiked-logo-white.png"
                alt="Beiked"
                width={900}
                height={320}
                className="bk-footer__logo"
              />
              <p className="bk-footer__tag">Good vibes, great bites.</p>
              <p className="bk-footer__endorse">
                Una oportunidad presentada y verificada por <b>Franquicias LATAM</b>
              </p>
              <VerifiedBadge />
            </div>
            <div className="bk-footer__cols">
              <div className="bk-footer__col">
                <h5>Franquicia</h5>
                <CtaLink href="#formato">El formato</CtaLink>
                <CtaLink href="#inversion">La inversión</CtaLink>
                <CtaLink href="#retorno">El retorno</CtaLink>
                <CtaLink href="#aplica">Aplica</CtaLink>
              </div>
              <div className="bk-footer__col">
                <h5>Beiked</h5>
                <a href={c.social.instagram} target="_blank" rel="noopener noreferrer">
                  Instagram @_beiked
                </a>
                <a href={c.social.tiktok} target="_blank" rel="noopener noreferrer">
                  TikTok @_beiked
                </a>
                <a href={c.social.web} target="_blank" rel="noopener noreferrer">
                  beiked.co
                </a>
              </div>
              <div className="bk-footer__col">
                <h5>Legal</h5>
                <a href="/terminos">Términos y condiciones</a>
                <a href="/privacidad">Privacidad</a>
                <a href="https://franquiciaslatam.com" target="_blank" rel="noopener noreferrer">
                  Franquicias LATAM
                </a>
              </div>
            </div>
          </div>
          <div className="bk-footer__bottom">
            <span>© {new Date().getFullYear()} Beiked · Franquicia presentada por Franquicias LATAM.</span>
            <span>Las galletas rellenas de Bogotá 🍪</span>
          </div>
        </div>
      </footer>
    </>
  );
}
