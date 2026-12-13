import Image from "next/image";
import { BEIKED } from "../data";
import { ApplyForm } from "./ApplyForm";
import { BeikedNav } from "./BeikedNav";
import { CtaLink } from "./CtaLink";
import { Faqs } from "./Faqs";
import { CalendlyEmbed } from "./CalendlyEmbed";
import { HeroLoop } from "./HeroLoop";
import { Reveal } from "./Reveal";
import { VerifiedBadge } from "./VerifiedBadge";
import { InstagramEmbeds } from "./InstagramEmbeds";
import { MarketsMap } from "./MarketsMap";
import { StoresMap } from "./StoresMap";
import { BrandLogo } from "./BrandLogo";
import { CountUp } from "./CountUp";
import { FounderVideo } from "./FounderVideo";
import { Walkthrough } from "./Walkthrough";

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
              <h1 className="bk-h-hero">
                {c.hero.headline.before}
                <span className="bk-h-hero__hl">{c.hero.headline.highlight}</span>
                {c.hero.headline.after}
              </h1>
            </Reveal>
            <Reveal delay={160}>
              <p className="bk-hero__sub">{c.hero.subhead}</p>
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
                  <CountUp className="bk-stat__v" value={s.value} />
                  <span className="bk-stat__l">{s.label}</span>
                </li>
              ))}
            </ul>
          </Reveal>
          <p className="bk-hero__rappi">
            <Image
              src={c.hero.rappi.logo.src}
              alt={c.hero.rappi.logo.alt}
              width={c.hero.rappi.logo.width}
              height={c.hero.rappi.logo.height}
              sizes="(max-width: 640px) 300px, 360px"
              className="bk-hero__rappi-logo"
            />
            <span>{c.hero.rappi.text}</span>
          </p>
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
                  <CountUp className="bk-beststore__v" value={c.brand.bestStore.value} />
                  <span className="bk-beststore__l">{c.brand.bestStore.label}</span>
                </div>
              </Reveal>
              <Reveal delay={80}>
                <div className="bk-card bk-stores">
                  <p className="bk-card__k">{c.brand.storesTitle}</p>
                  <StoresMap pins={c.brand.stores} more={c.brand.storesMore} />
                </div>
              </Reveal>
              <Reveal delay={140}>
                <div className="bk-photo bk-brand__photo">
                  <Image
                    src="/beiked/galletas-caja.jpg"
                    alt="Galletas Beiked partidas y apiladas, rellenas de queso crema y caramelo, junto a la caja rosada de la marca"
                    width={1684}
                    height={2528}
                    quality={90}
                    className="bk-brand__img"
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
                <FounderVideo video={c.founder.video} poster={c.founder.photo} />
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
              <Reveal delay={300}>
                <div className="bk-founder__facts">
                  {c.founder.facts.map((f) => (
                    <div key={f.label} className="bk-founder__fact">
                      <CountUp className="bk-founder__fv" value={f.value} />
                      <span className="bk-founder__fl">{f.label}</span>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>
          </div>

          <div className="bk-founder__collabsrow">
            <Reveal>
              <InstagramEmbeds
                posts={c.collabPosts}
                title={c.collabsTitle}
                titleClassName="bk-founder__ct"
              />
            </Reveal>
            {c.brandStrip.length > 0 ? (
              <Reveal delay={80}>
                <ul className="bk-logostrip" aria-label="Marcas con las que hemos colaborado">
                  {c.brandStrip.map((key) => {
                    const b = c.brands[key];
                    return (
                      <li key={key}>
                        <BrandLogo src={b.src} width={b.width} height={b.height} alt={b.name} />
                      </li>
                    );
                  })}
                </ul>
              </Reveal>
            ) : null}
          </div>

        </div>
      </section>

      {/* ── PRENSA ───────────────────────────────────────────────────────── */}
      <section id="prensa" className="bk-section bk-bg-paper">
        <div className="bk-container">
          <div className="bk-sec-head">
            <div>
              <Reveal>
                <Eyebrow>{c.press.eyebrow}</Eyebrow>
              </Reveal>
              <Reveal delay={60}>
                <h2 className="bk-h-sec">{c.press.title}</h2>
              </Reveal>
            </div>
          </div>
          <div className="bk-news">
            {c.press.items.map((n, i) => (
              <Reveal key={n.url} delay={Math.min(i, 3) * 70} className={i === 0 ? "bk-news__lead" : undefined}>
                <a className="bk-news__card" href={n.url} target="_blank" rel="noopener noreferrer">
                  <span className="bk-news__media">
                    <Image
                      src={n.thumb.src}
                      alt=""
                      width={n.thumb.width}
                      height={n.thumb.height}
                      quality={90}
                      sizes={i === 0 ? "(max-width: 760px) 92vw, 720px" : "(max-width: 760px) 40vw, 560px"}
                    />
                    {n.video ? (
                      <span className="bk-yt__play bk-news__play" aria-hidden>
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M8 5.5v13l11-6.5z" />
                        </svg>
                      </span>
                    ) : null}
                  </span>
                  <span className="bk-news__body">
                    <span className="bk-news__outlet">
                      {n.outlet}
                      {n.date ? <span className="bk-news__date"> · {n.date}</span> : null}
                    </span>
                    <h3 className="bk-news__h">{n.headline}</h3>
                    <span className="bk-news__cta">{n.cta} ↗</span>
                  </span>
                </a>
              </Reveal>
            ))}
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

          <Reveal>
            <InstagramEmbeds posts={c.videos.posts} title={c.videos.rowTitle} titleClassName="bk-card__k bk-videos__k" />
          </Reveal>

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
                  quality={90}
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
                  <Image src={g.src} alt={g.alt} width={1000} height={1000} quality={90} sizes="(max-width: 640px) 72vw, (max-width: 1000px) 45vw, 280px" />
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
                    quality={90}
                    sizes="(max-width: 900px) 90vw, 420px"
                  />
                </div>
                <p className="bk-why__t">{c.format.why}</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── RECORRIDO 3D ──────────────────────────────────────────────────── */}
      <section id="recorrido" className="bk-section bk-bg-ink bk-wt">
        <Image
          src="/beiked/il-cookie-yellow.png"
          alt=""
          aria-hidden
          width={600}
          height={600}
          className="bk-deco bk-deco--wt"
        />
        <div className="bk-container">
          <div className="bk-wt-head">
            <div>
              <Reveal>
                <Eyebrow>{c.walkthrough.eyebrow}</Eyebrow>
              </Reveal>
              <Reveal delay={60}>
                <p className="bk-tag">{c.walkthrough.tag}</p>
                <h2 className="bk-h-sec bk-h-sec--xl">{c.walkthrough.title}</h2>
              </Reveal>
            </div>
            <Reveal delay={120}>
              <p className="bk-lead">{c.walkthrough.body}</p>
            </Reveal>
          </div>
          <Reveal delay={160}>
            {gated ? (
              <div className="bk-wt-frame">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="bk-wt-poster" src={c.walkthrough.poster} alt="" aria-hidden />
              </div>
            ) : (
              <Walkthrough poster={c.walkthrough.poster} />
            )}
          </Reveal>
          <div className="bk-wt-stats">
            {c.walkthrough.stats.map((st, i) => (
              <Reveal key={st.value} delay={i * 70}>
                <div className="bk-wt-stat">
                  <span className="bk-wt-stat__v">{st.value}</span>
                  <span className="bk-wt-stat__l">{st.label}</span>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="bk-wt-foot">
            <p className="bk-note bk-note--dark">{c.walkthrough.credit}</p>
            <CtaLink href="#aplica" className="bk-btn bk-btn--yellow" label="walkthrough_apply">
              {c.walkthrough.cta} →
            </CtaLink>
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

      {/* ── MERCADOS ─────────────────────────────────────────────────────── */}
      <section id="mercados" className="bk-section bk-bg-yellow">
        <div className="bk-container">
          <div className="bk-grid-2 bk-markets__head">
            <div>
              <Reveal>
                <Eyebrow>{c.markets.eyebrow}</Eyebrow>
              </Reveal>
              <Reveal delay={60}>
                <h2 className="bk-h-sec">{c.markets.title}</h2>
              </Reveal>
            </div>
            <Reveal delay={120}>
              <p className="bk-lead">{c.markets.body}</p>
              <p className="bk-markets__open">{c.markets.open}</p>
            </Reveal>
          </div>
          <Reveal delay={80}>
            <MarketsMap countries={c.markets.countries} />
            <div className="bk-map__legend" aria-hidden>
              <span>
                <i className="bk-map__sw bk-map__sw--home" />
                {c.markets.legend.home}
              </span>
              <span>
                <i className="bk-map__sw bk-map__sw--intl" />
                {c.markets.legend.intl}
              </span>
            </div>
          </Reveal>
          <ul className="bk-mklist">
            {c.markets.countries.map((m) => (
              <li key={m.key} className={"home" in m && m.home ? "is-home" : undefined}>
                <p className="bk-mklist__name">{m.name}</p>
                {m.groups.map((g) => (
                  <p key={g.cities.join()}>
                    {"label" in g && g.label ? <b>{g.label}: </b> : null}
                    {g.cities.join(", ")}
                  </p>
                ))}
              </li>
            ))}
          </ul>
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
