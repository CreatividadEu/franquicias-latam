import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // A stray lockfile in the home directory makes Turbopack infer the wrong
  // workspace root (breaking tailwindcss resolution in dev); pin it here.
  turbopack: { root: __dirname },
  images: {
    // 90 is for brand photography (Beiked) where 75 visibly softens detail.
    qualities: [75, 90],
    remotePatterns: [
      { protocol: "https", hostname: "**" },
    ],
  },
  // Serve the empresarios funnel at the franquiciar. subdomain by rewriting
  // its root to /franquiciar — the URL bar keeps showing the subdomain (no
  // redirect). The subdomain must be attached to this Vercel project and
  // pointed at it in DNS before this takes effect.
  async rewrites() {
    return [
      {
        source: "/",
        has: [{ type: "host", value: "franquiciar.franquiciaslatam.com" }],
        destination: "/franquiciar",
      },
      {
        source: "/",
        has: [{ type: "host", value: "www.franquiciar.franquiciaslatam.com" }],
        destination: "/franquiciar",
      },
      // Microsite estático Totto Journey: URL limpia para el HTML de public/.
      { source: "/totto/journey", destination: "/totto/journey/index.html" },
      // El Camino Totto (presentación a Junta Directiva, exportada de Claude
      // Design): HTML estático de public/totto/camino. El HTML lleva
      // <base href="/totto/camino/"> para que sus videos (media/…) resuelvan
      // bien aunque la URL no termine en "/".
      { source: "/totto/camino", destination: "/totto/camino/index.html" },
      // Postal de Navidad Totto: HTML estático de public/totto_navidad.
      { source: "/totto_navidad", destination: "/totto_navidad/index.html" },
      // Propuesta de rol Totto × Stoika: HTML estático de public/totto_stoika.
      // Lleva <base href="/totto_stoika/"> para que media/… resuelva sin "/" final;
      // las películas de Camino Totto se toman de /totto/camino/media.
      { source: "/totto_stoika", destination: "/totto_stoika/index.html" },
      // Propuesta Zoe Coffee (ejercicio financiero interactivo): HTML estático de
      // public/zoe_coffee, un solo archivo sin media.
      { source: "/zoe_coffee", destination: "/zoe_coffee/index.html" },
      // Propuesta Mood × Parque Caracolí (landing gamificada para el centro
      // comercial): HTML estático de public/mood/caracoli, con app.js, fonts/ e
      // img/ al lado. Lleva <base href="/mood/caracoli/"> para que esas rutas
      // resuelvan aunque la URL no termine en "/".
      { source: "/mood/caracoli", destination: "/mood/caracoli/index.html" },
    ];
  },
  // The SAJÚ command center is an internal panel: never index it, whatever the
  // metadata says. Complements the `robots: noindex` of its layout.
  async headers() {
    return [
      // Recorrido 3D de Beiked: panoramas y póster con versión en el nombre
      // (p. ej. fachada-hi.v3.webp): se pueden cachear para siempre; al re-renderizar, subir la versión.
      {
        source: "/beiked/walkthrough/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/saju/dashboard/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        ],
      },
      // El expediente Caso 001 es confidencial y circula por enlace no listado:
      // nunca se indexa, pase lo que pase con la metadata de la página.
      {
        source: "/totto/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
      // La postal de Navidad circula por enlace directo y lleva a SharePoint
      // de Totto: no se indexa y no filtra el referrer.
      {
        source: "/totto_navidad/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
      {
        source: "/totto_navidad",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
      // La propuesta Totto × Stoika circula por enlace directo (incluye tarifa y
      // capturas del Caso 001): no se indexa y no filtra el referrer.
      {
        source: "/totto_stoika/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
      {
        source: "/totto_stoika",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
      // La propuesta Zoe Coffee circula por enlace directo: no se indexa y no
      // filtra el referrer.
      {
        source: "/zoe_coffee/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
      {
        source: "/zoe_coffee",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
      // La propuesta Mood × Parque Caracolí circula por enlace directo: no se
      // indexa y no filtra el referrer.
      {
        source: "/mood/caracoli/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
      {
        source: "/mood/caracoli",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
    ];
  },
  // Redirect the country vanity domains to their market sections. Each rule
  // fires only when the request Host matches, so they have no effect on the
  // primary franquiciaslatam.com domain. Each domain must be attached to this
  // Vercel project (see deploy notes).
  async redirects() {
    return [
      // El demo hardcodeado /totto-demo fue reemplazado por el módulo real.
      { source: "/totto-demo", destination: "/totto-way", permanent: true },
      { source: "/totto-demo/:path*", destination: "/totto-way", permanent: true },
      // Enlace corto para El Camino Totto.
      { source: "/camino-totto", destination: "/totto/camino", permanent: false },
      {
        source: "/:path*",
        has: [{ type: "host", value: "franquiciascolombia.com" }],
        destination: "https://franquiciaslatam.com/co",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.franquiciascolombia.com" }],
        destination: "https://franquiciaslatam.com/co",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "franquiciasecuador.com" }],
        destination: "https://franquiciaslatam.com/ec",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.franquiciasecuador.com" }],
        destination: "https://franquiciaslatam.com/ec",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
