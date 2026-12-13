import { MAP_AMERICAS, MAP_SPAIN } from "./mapPaths";

export type MarketCountry = {
  key: "co" | "pa" | "ec" | "ve" | "cr" | "es";
  name: string;
  /** Colombia: the market Beiked operates in today. */
  home?: boolean;
  groups: ReadonlyArray<{ readonly label?: string; readonly cities: readonly string[] }>;
};

/**
 * Where each country's card sits, as % of its panel, and where its leader
 * line ends (panel viewBox units). Hand-placed over sea or neutral land.
 */
const LAYOUT: Record<MarketCountry["key"], { left: number; top: number; to: [number, number] }> = {
  cr: { left: 1.5, top: 30, to: [62, 158] },
  pa: { left: 19, top: 2, to: [205, 64] },
  ve: { left: 64, top: 2, to: [560, 74] },
  co: { left: 56, top: 62, to: [428, 326] },
  ec: { left: 1.5, top: 68, to: [150, 372] },
  es: { left: 57, top: 63, to: [262, 230] },
};

function Card({ c }: { c: MarketCountry }) {
  const pos = LAYOUT[c.key];
  return (
    <div
      className={`bk-mapcard${c.home ? " bk-mapcard--home" : ""}`}
      style={{ left: `${pos.left}%`, top: `${pos.top}%` }}
    >
      <p className="bk-mapcard__name">{c.name}</p>
      <div className="bk-mapcard__cities">
        {c.groups.map((g) => (
          <p key={g.label ?? g.cities.join()}>
            {g.label ? <b>{g.label}: </b> : null}
            {g.cities.join(", ")}
          </p>
        ))}
      </div>
    </div>
  );
}

function Panel({
  map,
  countries,
  label,
}: {
  map: typeof MAP_AMERICAS | typeof MAP_SPAIN;
  countries: readonly MarketCountry[];
  label: string;
}) {
  const shapes = map.countries as Record<string, string>;
  const anchors = map.anchors as Record<string, readonly [number, number]>;
  const here = countries.filter((c) => shapes[c.key]);
  return (
    <figure className="bk-map__panel" aria-label={label}>
      <svg viewBox={`0 0 ${map.w} ${map.h}`} className="bk-map__svg" aria-hidden>
        <rect width={map.w} height={map.h} className="bk-map__sea" />
        <path d={map.land} className="bk-map__land" />
        {here.map((c) => (
          <path key={c.key} d={shapes[c.key]} className={c.home ? "bk-map__home" : "bk-map__intl"} />
        ))}
        {here.map((c) => {
          const [x, y] = anchors[c.key];
          const [tx, ty] = LAYOUT[c.key].to;
          return (
            <g key={`l-${c.key}`} className="bk-map__leader">
              <line x1={x} y1={y} x2={tx} y2={ty} />
              <circle cx={x} cy={y} r={5} />
            </g>
          );
        })}
      </svg>
      {here.map((c) => (
        <Card key={c.key} c={c} />
      ))}
    </figure>
  );
}

/** Priority markets: the Americas cluster and Spain, side by side. */
export function MarketsMap({ countries }: { countries: readonly MarketCountry[] }) {
  return (
    <div className="bk-map">
      <Panel map={MAP_AMERICAS} countries={countries} label="Colombia, Panamá, Costa Rica, Venezuela y Ecuador" />
      <Panel map={MAP_SPAIN} countries={countries} label="España" />
    </div>
  );
}
