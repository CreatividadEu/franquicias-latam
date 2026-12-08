import Image from "next/image";
import { BEIKED } from "../data";
import { Countdown } from "./Countdown";
import { PrelaunchForm } from "./PrelaunchForm";
import { VerifiedBadge } from "./VerifiedBadge";

/**
 * Pre-launch gate. Sits over the blurred, inert landing and is the only
 * interactive thing on the page until `BEIKED.launch.mode` flips to "live".
 * Visual language follows the reel's drop card: Rubine ground, yellow date
 * slab, pale-pink countdown tiles.
 */
export function PrelaunchGate() {
  const { launch } = BEIKED;
  return (
    <main className="bk-gate" id="prelanzamiento">
      <div className="bk-gate__inner">
        <section className="bk-gate__pitch" aria-labelledby="bk-gate-title">
          <Image
            src="/beiked/beiked-logo-white.png"
            alt="Beiked"
            width={900}
            height={320}
            className="bk-gate__logo"
            priority
          />
          <p className="bk-gate__pill">
            <span className="bk-gate__dot" aria-hidden />
            Prelanzamiento abierto
          </p>
          <h1 className="bk-gate__title" id="bk-gate-title">
            La franquicia Beiked se está horneando.
          </h1>
          <p className="bk-gate__sub">
            Las galletas rellenas de Bogotá abren su franquicia. Entérate antes que nadie del modelo,
            la inversión y las ciudades disponibles.
          </p>

          <div className="bk-drop">
            <span className="bk-drop__label">Drop público</span>
            <time className="bk-drop__date" dateTime={launch.dropAt.slice(0, 10)}>
              {launch.dropLabel}
            </time>
          </div>
          <Countdown target={launch.dropAt} doneLabel="Ya casi sale del horno." />
        </section>

        <div className="bk-gate__lockup">
          <span className="bk-gate__marks">
            <Image src="/beiked/beiked-b-white.png" alt="Beiked" width={360} height={359} className="bk-gate__b" />
            <span aria-hidden className="bk-gate__x">
              ×
            </span>
            <Image
              src="/beiked/fl-logo.png"
              alt="Franquicias LATAM"
              width={640}
              height={360}
              className="bk-gate__fl"
            />
          </span>
          <VerifiedBadge />
        </div>

        <section className="bk-gate__card" aria-labelledby="bk-gate-form-title">
          <Image
            src="/beiked/stk-good-vibes.png"
            alt=""
            aria-hidden
            width={520}
            height={462}
            className="bk-gate__sticker"
          />
          <PrelaunchForm />
        </section>
      </div>

      <div className="bk-gate__legal-wrap">
        <p className="bk-gate__legal">
          Página informativa de prelanzamiento. No constituye oferta de franquicia ni garantía de
          resultados, y no reemplaza la Circular de Oferta de Franquicia ni el contrato. ©{" "}
          {new Date().getFullYear()} Beiked · Franquicia presentada por Franquicias LATAM.
        </p>
      </div>
    </main>
  );
}
