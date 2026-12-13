import Image from "next/image";

export type StorePin = {
  n: number;
  name: string;
  area: string;
  /** Position on the base map, % of width / height. */
  x: number;
  y: number;
  /** Which side of the pin the label sits on (desktop). */
  side: "left" | "right" | "below";
};

/**
 * Beiked's Bogotá points on a brand-colored base map. The base image is drawn
 * from OpenStreetMap roads (© OpenStreetMap contributors, ODbL) in Beiked
 * pinks; it covers lon −74.135…−74.005, lat 4.635…4.785, so
 * x = (lon + 74.135) / 0.13 · 100 and y = (4.785 − lat) / 0.15 · 100.
 */
export function StoresMap({
  pins,
  more,
}: {
  pins: readonly StorePin[];
  /** Numbered points listed under the map without a pin. */
  more?: readonly { n: number; name: string; area: string }[];
}) {
  return (
    <div className="bk-stmap">
      <div className="bk-stmap__map">
        <Image
          src="/beiked/mapa-bogota.png"
          alt="Mapa del norte y occidente de Bogotá con los puntos Beiked"
          width={1296}
          height={1500}
          sizes="(max-width: 900px) 92vw, 520px"
          className="bk-stmap__base"
        />
        {pins.map((p) => (
          <div key={p.n} className={`bk-stmap__pin bk-stmap__pin--${p.side}`} style={{ left: `${p.x}%`, top: `${p.y}%` }}>
            <span className="bk-stmap__dot" aria-hidden>
              {p.n}
            </span>
            <span className="bk-stmap__label">
              <b>{p.name}</b>
              <span>{p.area}</span>
            </span>
          </div>
        ))}
        <span className="bk-stmap__osm">© OpenStreetMap</span>
      </div>
      <ol className="bk-stmap__list">
        {pins.map((p) => (
          <li key={p.n}>
            <span className="bk-stmap__dot" aria-hidden>
              {p.n}
            </span>
            <span>
              <b>{p.name}</b>
              <span>{p.area}</span>
            </span>
          </li>
        ))}
        {more?.map((m) => (
          <li key={m.n} className="is-extra">
            <span className="bk-stmap__dot" aria-hidden>
              {m.n}
            </span>
            <span>
              <b>{m.name}</b>
              <span>{m.area}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
