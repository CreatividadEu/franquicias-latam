import Image from "next/image";

export type StorePin = {
  n: number;
  name: string;
  area: string;
  /** Real location (WGS84). The component projects it onto the base map. */
  lat: number;
  lon: number;
  /** Which side of the pin the label sits on (desktop). */
  side: "left" | "right" | "below";
  /** Shorter second line for the label on the map, when `area` is too long to fit. */
  mapArea?: string;
  /**
   * Draw a crowded pin this far (in % of the map) from its real location, so it doesn't
   * cover a neighbour (e.g. Calle 90, ~300 m from Salvio 93, which is one dot apart here).
   */
  offset?: { dx: number; dy: number };
};

/**
 * Base image extent. Drawn from OpenStreetMap roads (© OpenStreetMap
 * contributors, ODbL) in Beiked pinks. To redraw it with another extent, change
 * these bounds and the image together: every pin is projected from lat/lon.
 */
const BOUNDS = { west: -74.135, east: -74.005, north: 4.785, south: 4.635 };
const IMAGE = { src: "/beiked/mapa-bogota.png", width: 1296, height: 1500 };
/** Points beyond the map's south edge are drawn on the edge with an arrow and their distance. */
const EDGE_Y = 95.5;
const KM_PER_DEG_LAT = 111.2;

function project(lat: number, lon: number) {
  return {
    x: ((lon - BOUNDS.west) / (BOUNDS.east - BOUNDS.west)) * 100,
    y: ((BOUNDS.north - lat) / (BOUNDS.north - BOUNDS.south)) * 100,
  };
}

export function StoresMap({
  pins,
  more,
}: {
  pins: readonly StorePin[];
  /** Numbered points listed under the map without a pin. */
  more?: readonly { n: number; name: string; area: string }[];
}) {
  const placed = pins.map((p) => {
    const at = project(p.lat, p.lon);
    const south = at.y > 100;
    const shown = south
      ? { x: at.x, y: EDGE_Y }
      : { x: at.x + (p.offset?.dx ?? 0), y: at.y + (p.offset?.dy ?? 0) };
    const km = south ? (BOUNDS.south - p.lat) * KM_PER_DEG_LAT : 0;
    return { ...p, at, shown, south, km };
  });

  return (
    <div className="bk-stmap">
      <div className="bk-stmap__map">
        <Image
          src={IMAGE.src}
          alt="Mapa del norte y occidente de Bogotá con los puntos Beiked"
          width={IMAGE.width}
          height={IMAGE.height}
          sizes="(max-width: 900px) 92vw, 520px"
          className="bk-stmap__base"
        />
        {placed.map((p) => (
          <div
            key={p.n}
            className={`bk-stmap__pin bk-stmap__pin--${p.side}${p.south ? " bk-stmap__pin--south" : ""}`}
            style={{ left: `${p.shown.x}%`, top: `${p.shown.y}%` }}
          >
            <span className="bk-stmap__dot" aria-hidden>
              {p.n}
            </span>
            <span className="bk-stmap__label">
              <b>{p.name}</b>
              <span>{p.mapArea ?? p.area}</span>
              {p.south && <span className="bk-stmap__far">↓ {p.km.toFixed(0)} km al sur, fuera del mapa</span>}
            </span>
          </div>
        ))}
        <span className="bk-stmap__osm">© OpenStreetMap</span>
      </div>
      <ol className="bk-stmap__list">
        {placed.map((p) => (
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
