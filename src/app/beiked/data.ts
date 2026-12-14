import type { MarketCountry } from "./_components/MarketsMap";
import type { StorePin } from "./_components/StoresMap";

/**
 * BEIKED landing — content source of truth.
 *
 * Figures come from the "Dossier de Franquicia Beiked" (Oct 2026), built on the
 * financial viability model v2.0 for the local de 40 m². No invented stats. The
 * per-cookie cost waterfall and the plant's transfer margin are deliberately
 * left out: they are shared with candidates after the confidentiality
 * agreement, not on a public page.
 */

export const BEIKED = {
  slug: "beiked",

  /**
   * LAUNCH SWITCH.
   * "prelaunch" → the landing renders blurred behind a waitlist gate.
   * "live"      → the full landing is public.
   * Flip `mode` to "live" and deploy on drop day.
   */
  launch: {
    mode: "live" as "prelaunch" | "live",
    /** Public drop — drives the countdown. 5:30 p.m. in Bogotá (UTC−5). */
    dropAt: "2026-12-13T17:30:00-05:00",
    dropLabel: "13.12.26",
    /**
     * Review bypass: /beiked?preview=<key> shows the full landing while the
     * gate is up. It is a convenience for approvals, not a secret — the repo
     * is public. Override with the BEIKED_PREVIEW_KEY env var if needed.
     */
    previewKey: "horno",
  },

  /** Version tag stored with every consent, so wording changes stay traceable. */
  consentVersion: "2026-12",

  social: {
    instagram: "https://www.instagram.com/_beiked/",
    tiktok: "https://www.tiktok.com/@_beiked",
    web: "https://www.beiked.co/",
  },

  hero: {
    /** «más famosas» renders in brand yellow. */
    headline: { before: "Las galletas ", highlight: "más famosas", after: " ahora en tu ciudad." },
    subhead:
      "Un local de 40 m² que hornea en punto y vende gelato artesanal. Nuestra planta te entrega las galletas congeladas listas para hornear y las mezclas de gelato listas.",
    /** Discreet proof line under the hero: Rappi's Bigote Dorado award logo (sent by Beiked) + what the award recognizes. */
    rappi: {
      text: "Reconocimiento a los mejores restaurantes a domicilio dentro de la plataforma",
      logo: { src: "/beiked/rappi-bigote-dorado.png", width: 1049, height: 661, alt: "Premios Rappi Bigote Dorado" },
    },
    stats: [
      { value: "10", label: "puntos propios en Bogotá" },
      { value: "24", label: "sabores, 12 en carta" },
      { value: "20–26%", label: "EBITDA proyectado" },
    ],
  },

  brand: {
    eyebrow: "La marca",
    title: "Nacimos en pandemia para llevar felicidad a través de la repostería.",
    body: "Beiked es una marca bogotana de galletas rellenas, fundada por Estefanía Lattanzio. Sabores disruptivos, rellenos generosos y un lenguaje visual que se volvió viral: hoy es la marca de galletas más vendida en Rappi y la más reconocida de la ciudad, con puntos en los centros comerciales de mayor tráfico y una planta propia que abastece toda la red.",
    nameNote: "Beiked significa «horneado», pero mal escrito.",
    timeline: [
      { year: "2020", text: "Primera venta en mayo, a domicilio y en plena pandemia. En octubre llega el primer video viral." },
      { year: "2022", text: "Abre el primer punto físico en Bogotá." },
      { year: "2024", text: "El gelato artesanal entra a la carta en diciembre." },
      { year: "2026", text: "10 puntos propios, planta propia y franquicia abierta con el local de 40 m²." },
    ],
    bestStore: {
      value: "$142 M",
      label: "de venta mensual promedio en el mejor punto (Palatino, abr–sep 2026)",
    },
    /**
     * Points on the Bogotá map, north to south, as real coordinates (the map projects them).
     * Addresses from beiked.co/local, geocoded with OpenStreetMap. El Retiro has two points (pisos 1 y 3).
     * Calle 90 (Chicó) sits under Salvio 93 at this scale: drawn just west of it (`offset`).
     * Distrito Salvaje (Cra 7 # 27-30) is south of the base map: drawn on its south edge with the distance.
     */
    storesTitle: "Dónde estamos hoy · Bogotá",
    stores: [
      { n: 1, name: "C.C. Santafé", area: "Autopista Norte · Calle 185", lat: 4.7622, lon: -74.0463, side: "left" },
      { n: 2, name: "C.C. Plaza Imperial", area: "Suba", lat: 4.7505, lon: -74.0954, side: "right" },
      { n: 3, name: "C.C. San Rafael", area: "Calle 134", lat: 4.7231, lon: -74.0622, side: "left" },
      { n: 4, name: "C.C. Palatino", area: "Carrera 7 · Calle 140", lat: 4.7166, lon: -74.03, side: "below" },
      { n: 5, name: "Salvio 93", area: "Parque de la 93", lat: 4.6778, lon: -74.0502, side: "right" },
      { n: 6, name: "C.C. El Retiro", area: "Calle 82 · pisos 1 y 3", lat: 4.6661, lon: -74.054, side: "right" },
      { n: 7, name: "C.C. Salitre Plaza", area: "Ciudad Salitre", lat: 4.6544, lon: -74.1104, side: "right" },
      { n: 8, name: "Calle 90", area: "Chicó", lat: 4.6745, lon: -74.0515, side: "left", offset: { dx: -13, dy: 3 } },
      { n: 9, name: "Distrito Salvaje", area: "Food hall · Carrera 7 con Calle 27", mapArea: "Food hall · Cra 7 con Calle 27", lat: 4.6148, lon: -74.0693, side: "left" },
    ] as const satisfies ReadonlyArray<StorePin>,
    closing: "Una marca que la gente ya busca: el punto no tiene que explicar qué es Beiked, solo hornear.",
  },

  /**
   * The founder. Bio facts come from her interview in La República
   * (24 Nov 2026) and the Las2orillas profile; nothing here is invented.
   * The portrait is a still from Beiked's own Dec 2026 franchise shoot.
   */
  founder: {
    eyebrow: "La fundadora",
    name: "Estefanía Lattanzio",
    role: "Fundadora y CEO de Beiked",
    title: "Empezó en la terraza de su mamá. Hoy lidera la expansión.",
    bio: [
      "Repostera empírica y administradora de empresas del CESA. Ha llevado a Beiked a colaborar con marcas como Adidas, Alpina, Clinique (Black Honey) y Franuí.",
      "En 2020, en plena pandemia, empezó a hornear en la terraza de la casa de su mamá con los dos millones de pesos de su liquidación. La marca creció en redes, sobre todo en TikTok, donde ella misma prueba cada sabor y responde a la comunidad en cámara.",
      "Hoy Beiked tiene 10 puntos en Bogotá, planta propia y cerca de 40 colaboradores. Hornea más de 1.000 galletas al día y Estefanía lidera la expansión por franquicias, con la meta de crecer al menos 40% en 2027.",
    ],
    facts: [
      { value: "2020", label: "nace en pandemia" },
      { value: "+1.000", label: "galletas al día" },
      { value: "≈40", label: "colaboradores" },
    ],
    /** Cover of the founder video: Beiked's own photo, served from the original file (no re-encode). */
    photo: {
      src: "/beiked/estefania-portada.png",
      alt: "Estefanía Lattanzio, fundadora de Beiked, sentada en uno de sus puntos",
      width: 1070,
      height: 1696,
    },
    /** The reel Beiked posted on Instagram, encoded for web (H.264 720×1280, faststart). */
    video: {
      src: "/beiked/estefania-video.mp4",
      width: 720,
      height: 1280,
      label: "Video de Estefanía Lattanzio presentando la franquicia Beiked",
    },
  },

  /**
   * Third-party coverage, its own section. Thumbnails: each outlet's own
   * share image (og:image) or video cover; Las2orillas blocks image requests,
   * so its card uses a Beiked product photo. Headlines quote the source.
   */
  press: {
    eyebrow: "En prensa",
    title: "Lo que dicen de Beiked.",
    items: [
      {
        outlet: "La República",
        date: "Nov 2026",
        headline: "«Hacemos más de 1.000 galletas diarias y esperamos crecer hasta 40% el próximo año»",
        url: "https://www.larepublica.co/empresas/entrevista-con-estefania-lattanzio-fundadora-y-ceo-de-beiked-4530666",
        cta: "Leer en La República",
        thumb: { src: "/beiked/press-larepublica.jpg", width: 800, height: 420 },
        video: false,
      },
      {
        outlet: "BossTank · Podcast",
        date: "Con @alvarorodriguezf",
        headline: "Lo que no le contaron de ser su propia jefe",
        url: "https://www.instagram.com/p/DdXal8ihwcb/",
        cta: "Ver en Instagram",
        thumb: { src: "/beiked/ig-bosstank.jpg", width: 720, height: 1280 },
        video: true,
      },
      {
        outlet: "Money Mornings · Skandia",
        date: "Entrevista",
        headline: "La historia de Beiked contada por Estefanía",
        url: "https://www.youtube.com/watch?v=51t832h1ooU",
        cta: "Ver en YouTube",
        thumb: { src: "/beiked/press-money-mornings.jpg", width: 800, height: 450 },
        video: true,
      },
      {
        outlet: "Revista Diners",
        date: "Sep 2024",
        headline: "«La reina de las galletas en Bogotá»",
        url: "https://revistadiners.com.co/estilo-de-vida/gastronomia/144383_galletas-en-bogota/",
        cta: "Leer en Diners",
        thumb: { src: "/beiked/press-diners.jpg", width: 800, height: 533 },
        video: false,
      },
      {
        outlet: "Las2orillas",
        date: "Sep 2024",
        headline: "«Una de las galletas más famosas de Bogotá»",
        url: "https://www.las2orillas.co/por-que-las-galletas-beiked-se-han-convertido-en-una-de-las-galletas-mas-famosas-de-bogota/",
        cta: "Leer en Las2orillas",
        thumb: { src: "/beiked/press-las2orillas.jpg", width: 1000, height: 1000 },
        video: false,
      },
    ],
  },

  /** Direct lines to the Franquicias LATAM expansion team. */
  contact: {
    whatsapp: "34695126804",
    whatsappMessage: "Hola, quiero información sobre la franquicia Beiked.",
    calendly: "https://calendly.com/franquicias_latam/programa_aceleradora_franquicias",
  },

  booking: {
    eyebrow: "Agenda una llamada",
    title: "20 minutos con el equipo de expansión.",
    body: "Antes de aplicar, habla con Franquicias LATAM. Revisamos tu perfil, la ciudad que te interesa y tu capital. También resolvemos las dudas del modelo.",
    points: [
      "Tu perfil de inversión y el capital disponible",
      "La ciudad y el tipo de local que buscas",
      "El siguiente paso concreto, sin compromiso",
    ],
    whatsappCta: "Prefiero escribir por WhatsApp",
  },

  /**
   * Collab brands' logos: the brands' own files, flattened to black on a
   * transparent background (public/beiked/logos). Adidas comes from the
   * public-domain vector on Wikimedia Commons (the file received carried a
   * stock-photo watermark).
   */
  brands: {
  adidas: { name: "Adidas", src: "/beiked/logos/adidas.png", width: 1188, height: 802 },
  alpina: { name: "Alpina", src: "/beiked/logos/alpina.png", width: 288, height: 165 },
  clinique: { name: "Clinique", src: "/beiked/logos/clinique.png", width: 600, height: 122 },
  franui: { name: "Franuí", src: "/beiked/logos/franui.png", width: 1084, height: 318 },
  },

  collabsTitle: "Collabs con marcas que amamos",
  /**
   * Logo strip under the collabs, recolored in the site palette. Add entries
   * as { name, src, width, height } with the brand's own logo file (SVG or
   * transparent PNG) in /public/beiked/logos/. Empty = hidden.
   */
  brandStrip: ["adidas", "alpina", "clinique", "franui"],

  /**
   * The collabs as posted on Instagram (@_beiked), embedded under the founder
   * block. Optional `logo` replaces the text pill with the brand's logo.
   */
  collabPosts: [
    {
      code: "DRir0EgkeD1",
      logo: { src: "/beiked/logos/adidas.png", width: 1188, height: 802, alt: "Adidas" },
      label: "Collab · Adidas",
      thumb: "/beiked/ig-collab-adidas.jpg",
      alt: "Galletas de swirl de naranja y vainilla rellenas de mermelada de naranja, el sabor del Mundial con Adidas",
      width: 640,
      height: 853,
    },
    {
      code: "Ddt9lx7xSR5",
      logo: { src: "/beiked/logos/alpina.png", width: 288, height: 165, alt: "Alpina" },
      label: "Collab · Alpina",
      thumb: "/beiked/ig-collab-alpina.jpg",
      alt: "Galletas Tarta Vasca × Parmesano Alpina con la caja de la edición especial",
      width: 640,
      height: 853,
    },
    {
      code: "DbWRjZ0x46V",
      logo: { src: "/beiked/logos/clinique.png", width: 600, height: 122, alt: "Clinique" },
      label: "Collab · Clinique",
      thumb: "/beiked/ig-collab-clinique.jpg",
      alt: "Masa de doble chocolate de la galleta Black Honey, collab de Clinique y Beiked",
      width: 640,
      height: 1136,
    },
    {
      code: "DayN53alN45",
      logo: { src: "/beiked/logos/franui.png", width: 1084, height: 318, alt: "Franuí" },
      label: "Collab · Franuí",
      thumb: "/beiked/ig-collab-franui.jpg",
      alt: "Kit de la collab Franuí × Beiked: lonchera, termo, galleta, llavero y potes Franuí",
      width: 640,
      height: 853,
    },
  ],

  /**
   * The 5 posts with the most engagement in the last month (Nov–Dec 2026),
   * chosen by Beiked from its Instagram insights, in their order. Embedded
   * with Instagram's own player; the covers are the fallback.
   */
  videos: {
    eyebrow: "La audiencia",
    title: "Cada sabor nuevo se estrena en cámara.",
    body: "Beiked creció sin pauta masiva: cada lanzamiento se estrena en redes y la comunidad opina. Aquí, cinco publicaciones para entender cómo habla la marca.",
    rowTitle: "Destacados en Instagram",
    posts: [
      {
        code: "Dcgsy4QB7nu",
        label: "Beiked × Pisos",
        thumb: "/beiked/ig-top-pisos.jpg",
        alt: "Video de la campaña Beiked × Pisos",
        width: 560,
        height: 315,
      },
      {
        code: "DCnYCa8paQV",
        label: "Nuevo branding",
        thumb: "/beiked/ig-top-branding.jpg",
        alt: "Reel «Lo auténtico nunca pasa de moda», con el que Beiked presentó su nueva imagen",
        width: 360,
        height: 640,
      },
      {
        code: "DY2tK4elmUi",
        label: "Collab · A Lot Studio",
        thumb: "/beiked/ig-top-alotstudio.jpg",
        alt: "Estefanía Lattanzio con la colección de ropa Beiked × A Lot Studio",
        width: 560,
        height: 700,
      },
      {
        code: "DbbtpGpFEJs",
        label: "Collab · Clinique",
        thumb: "/beiked/ig-top-blackhoney.jpg",
        alt: "Galletas Black Honey de doble chocolate con cerezas, honeycomb y el labial de Clinique",
        width: 560,
        height: 746,
      },
      {
        code: "DfpZtKFFMmU",
        label: "Sabor nuevo · Pain au chocolat",
        thumb: "/beiked/ig-top-painauchocolat.jpg",
        alt: "Galleta Pain au chocolat de Beiked con Jade Pimont Pâtisserie Française",
        width: 560,
        height: 747,
      },
    ],
  },

  product: {
    eyebrow: "El producto",
    title: "Rellena y horneada al momento.",
    body: "Beiked hace la parte compleja de la producción: masas, rellenos y mezclas de gelato. El punto recibe las galletas congeladas, listas para hornear, las hornea en tandas cortas y las vende calientes. Cada sabor está costeado al gramo: el franquiciado conoce su costo por unidad y su margen bruto está protegido.",
    lineFlavors: [
      "Classic Chocolate Chip",
      "Nutella",
      "Cacao y Malta",
      "Kinder & Kinder Bueno",
      "Brownie Pistachio",
      "Birthday Cake",
      "Cinnamon Roll",
      "Key Lime Pie",
      "Brigadeiro de Leche en Polvo",
    ],
    /** Beiked's current "Sabores de temporada" (beiked.co, Dec 2026). */
    seasonalFlavors: ["Tiramisú", "Matcha Caramelo de Maracuyá", "Hershey's S'mores"],
    /** Photos from Beiked's own product shoots (Drive · FOTOS BEIKED). */
    photo: {
      src: "/beiked/reeses-stack.jpg",
      alt: "Galletas Reese's de Beiked partidas y apiladas, con el relleno de mantequilla de maní y chocolate a la vista",
      width: 1000,
      height: 1000,
    },
    /** Order chosen by Beiked (Estefanía), top to bottom. */
    gallery: [
      {
        src: "/beiked/gal-frambuesa.jpg",
        alt: "Galletas rosadas de frambuesa y chocolate blanco apiladas, con el relleno de mermelada a la vista",
        caption: "Frambuesa",
      },
      {
        src: "/beiked/gal-gelato-kinder.jpg",
        alt: "Vaso de gelato de Kinder Bueno con trozos de chocolate",
        caption: "Gelato · Kinder Bueno",
      },
      {
        src: "/beiked/gal-smores.jpg",
        alt: "Galleta de chocolate S'mores abierta con las manos, con malvavisco tostado y chocolate derretido",
        caption: "S'mores",
      },
      {
        src: "/beiked/gal-gelato-pistacho.jpg",
        alt: "Vaso de gelato de pistacho con pistachos tostados alrededor",
        caption: "Gelato · Pistacho",
      },
    ],
    rotation:
      "La carta rota por temporada para sostener la novedad en redes. El franquiciado no desarrolla producto: lo recibe listo.",
    extras: [
      {
        title: "+ Gelato",
        body: "Gelato artesanal con mantecador propio: el segundo motor de venta del local.",
      },
      {
        title: "+ Café",
        body: "Máquina en comodato: ticket más alto, sin CAPEX.",
      },
    ],
  },

  format: {
    eyebrow: "El formato franquiciado",
    tag: "Local de 40 m²",
    title: "La planta produce. Tú horneas y vendes.",
    body: "Replica la estructura real de nuestros puntos de mayor venta: dos vendedores que hornean y atienden, un horno de hornear y uno de calentar, vitrina de gelato y mantecador, salón pequeño con mesas. Toda la complejidad de producción queda en la planta Beiked.",
    steps: [
      {
        n: "1",
        title: "Planta Beiked",
        body: "Galletas congeladas listas para hornear, mezclas de gelato y empaque de marca: el 95% de lo que vende el punto, con precio de transferencia cost-plus auditable.",
      },
      {
        n: "2",
        title: "Tu local",
        body: "Hornea en tandas cortas, manteca el gelato y vende. Compras locales mínimas, de proveedores aprobados.",
      },
      {
        n: "3",
        title: "Dos canales",
        body: "Venta directa en tienda (≈60% de la venta hoy) y Rappi (≈40%). El salón busca subir aún más el peso del canal directo.",
      },
    ],
    sheet: [
      ["Ubicación objetivo", "Centro comercial, piso 1"],
      ["Equipo", "2 vendedores + franquiciado"],
      ["Horario", "10:00–21:00 · 30 días"],
      ["Arriendo de referencia", "$6,0 M/mes · ≤ 8% de la venta"],
      ["Gasto fijo mensual", "$16,6 M"],
      ["Obra de adecuación", "$70 M"],
    ] as ReadonlyArray<readonly [string, string]>,
    why: "Por qué 40 m² y no una isla: el salón deja 2× más contribución por galleta vendida en tienda que por Rappi.",
  },

  /**
   * "Recorre el local": navigable walkthrough of the built 40 m² store.
   * Stops are Cycles (Blender) path-traced panoramas; geometry from the Sona
   * Arquitectura plans, finishes from photos of the store as built (Dec 2026).
   * Engine: `_walkthrough/` · assets: `public/beiked/walkthrough/`.
   */
  walkthrough: {
    eyebrow: "Recorrido 3D · Formato 40 m²",
    tag: "Render fotorrealista",
    title: "40 m². Cada centímetro, pensado.",
    body: "Recorre el local Beiked tal como quedó construido: neón blanco sobre la pared de cajas, galletas recién horneadas bajo campanas doradas siempre encendidas y helado en la misma barra.",
    stats: [
      { value: "40 m²", label: "Huella total del local, 9,1 × 4,5 m" },
      { value: "1 barra", label: "Galletas, helado y café en un solo frente en L" },
      { value: "6 puestos", label: "Banca en madera pegada al muro, butacas amarillas" },
      { value: "168 cm", label: "Vitrina de helado al centro de la barra" },
    ],
    credit:
      "Recorrido con imágenes fotorrealistas renderizadas a partir de los planos de Sona Arquitectura y Diseño y de fotografías del local terminado.",
    cta: "Quiero abrir un Beiked",
    poster: "/beiked/walkthrough/poster-fachada.v3.jpg",
  },

  investment: {
    eyebrow: "La inversión",
    unit: "COP · sin IVA",
    total: "$277 M",
    totalLabel:
      "Inversión total del franquiciado, con canon, inventario y capital de trabajo incluidos.",
    perM2: "≈ $4,0 M por m² de CAPEX",
    /** Millones de pesos. */
    breakdown: [
      ["Canon de entrada, pago único", "65,0"],
      ["Obra y adecuación del local", "70,0"],
      ["Hornos de hornear y calentar", "14,0"],
      ["Vitrina de gelato y exhibición", "30,0"],
      ["Mantecador de gelato", "30,0"],
      ["Congelador, mesas y sillas, mini bar", "15,0"],
      ["Computador, POS e impresora", "2,0"],
      ["Inventario inicial, ≈ 2 semanas", "6,0"],
      ["Preoperativos: licencias, capacitación, lanzamiento", "12,0"],
      ["Capital de trabajo, 2 meses de gasto fijo", "33,3"],
    ] as ReadonlyArray<readonly [string, string]>,
    breakdownTotal: "277,3",
    conditions: [
      { k: "Canon de entrada", v: "$65 M", note: "Pago único" },
      { k: "Regalía operativa", v: "5%", note: "Sobre la venta neta" },
      { k: "Fondo de publicidad", v: "2%", note: "Sobre la venta neta" },
      { k: "Suministro de planta", v: "Cost-plus", note: "Precio de transferencia auditable" },
    ],
    breakeven: [
      {
        value: "96 / día",
        label: "galletas que cubren todo el gasto fijo: $42,7 M de venta mensual",
      },
      {
        value: "150–317",
        label: "galletas al día que venden hoy nuestros puntos propios",
      },
    ],
  },

  returns: {
    eyebrow: "El retorno",
    unit: "Horizonte 5 años · COP",
    title: "17 a 25 meses para recuperar la inversión.",
    body: "Incluida la curva de arranque, en los escenarios optimista y base. El impuesto de renta del 35% ya está descontado en todos los indicadores.",
    kpis: [
      { k: "Margen EBITDA", v: "20 · 26%", note: "Mes estabilizado" },
      { k: "ROI anual", v: "53 · 82%", note: "Caja libre anual sobre la inversión" },
      { k: "TIR a 5 años", v: "56 · 104%", note: "Tasa interna de retorno anual" },
      { k: "Múltiplo", v: "2,7 · 4,1×", note: "Caja acumulada neta sobre lo invertido" },
    ],
    kpiLegend: "Base · optimista",
    scenarios: {
      head: ["Mes estabilizado", "Base", "Optimista"],
      rows: [
        ["Galletas al día", "196", "237"],
        ["Mix Rappi / tienda", "50 / 50", "40 / 60"],
        ["Ventas brutas", "$87,8 M", "$106,0 M"],
        ["EBITDA", "$17,6 M", "$27,5 M"],
        ["Margen EBITDA", "20%", "26%"],
        ["Flujo de caja libre", "$12,4 M", "$18,8 M"],
      ] as ReadonlyArray<readonly [string, string, string]>,
    },
    cookies: {
      title: "Galletas al día · equilibrio, escenarios y red actual",
      max: 317,
      bars: [
        { label: "Punto de equilibrio", value: 96, kind: "line" },
        { label: "Salitre, punto propio", value: 150, kind: "own" },
        { label: "Franquicia · base", value: 196, kind: "base" },
        { label: "Franquicia · optimista", value: 237, kind: "opt" },
        { label: "Palatino, punto propio", value: 317, kind: "own" },
      ],
      note: "Promedio abr–sep 2026 para los puntos propios.",
    },
    safety: {
      value: "51%",
      label:
        "de margen de seguridad del escenario base sobre el equilibrio: la venta puede caer a la mitad antes de que el local deje de cubrir sus gastos fijos.",
    },
    ramp: {
      title: "Curva de arranque",
      months: [65, 75, 85, 90, 95, 100],
      note: "El capital de trabajo cubre la maduración.",
    },
    context:
      "El escenario base vende menos que la red: $87,8 M es un 28% del camino entre Salitre ($67 M) y Palatino ($142 M).",
  },

  markets: {
    eyebrow: "Dónde abrimos",
    title: "Colombia primero. La región y España, en la mira.",
    body: "En Colombia priorizamos estas ciudades principales e intermedias: la planta abastece a diario Bogotá y la Sabana; en las demás entramos con un socio local que conoce su ciudad. Fuera de Colombia, los mercados prioritarios son Panamá, Ecuador, Venezuela, Costa Rica y España.",
    open: "¿Tienes en mente otra ciudad u otro país? Estamos abiertos a otras propuestas.",
    legend: { home: "Colombia, mercado actual", intl: "Mercado internacional prioritario" },
    countries: [
      {
        key: "co",
        name: "Colombia",
        home: true,
        groups: [
          { label: "Principales", cities: ["Bogotá", "Medellín", "Barranquilla", "Bucaramanga", "Cartagena"] },
          { label: "Intermedias", cities: ["Ibagué", "Montería", "Chía", "Cajicá"] },
        ],
      },
      { key: "pa", name: "Panamá", groups: [{ cities: ["Ciudad de Panamá"] }] },
      { key: "ec", name: "Ecuador", groups: [{ cities: ["Quito", "Guayaquil", "Cuenca"] }] },
      { key: "ve", name: "Venezuela", groups: [{ cities: ["Caracas", "Valencia", "Maracaibo"] }] },
      { key: "cr", name: "Costa Rica", groups: [{ cities: ["San José"] }] },
      { key: "es", name: "España", groups: [{ cities: ["Madrid", "Barcelona", "Valencia"] }] },
    ] as const satisfies ReadonlyArray<MarketCountry>,
  },

  support: {
    eyebrow: "Lo que recibes",
    title: "Tú pones el local y las ganas. Nosotros, todo lo demás.",
    items: [
      {
        title: "Producto listo desde planta",
        body: "Galletas congeladas listas para hornear, mezclas de gelato listas y empaque de marca para toda la carta, con precio de transferencia cost-plus auditable y entrega programada.",
      },
      {
        title: "Marca y contenido",
        body: "El fondo de publicidad del 2% se invierte en Instagram y TikTok, lanzamientos de sabor y campañas por punto.",
      },
      {
        title: "Apertura acompañada",
        body: "Selección y aprobación del local, diseño del punto, lista de equipamiento, licencias y plan de lanzamiento.",
      },
      {
        title: "Operación estandarizada",
        body: "Capacitación en horneado, mantecado y servicio; manuales, recetas y estándares de marca; soporte continuo de la central.",
      },
    ],
    processTitle: "Proceso para abrir tu Beiked",
    process: [
      { n: "01", title: "Conversación inicial", body: "Perfil, ciudad y capital disponible." },
      { n: "02", title: "Modelo y local", body: "Revisión del modelo financiero y aprobación del punto." },
      { n: "03", title: "Contrato y canon", body: "Firma del contrato de franquicia y pago del canon." },
      { n: "04", title: "Obra y formación", body: "Adecuación, equipamiento y entrenamiento del equipo." },
      { n: "05", title: "Apertura", body: "Lanzamiento con campaña en redes y acompañamiento en sitio." },
    ],
  },

  faqs: [
    {
      q: "¿Cuánto cuesta abrir un Beiked?",
      a: "La inversión total del local de 40 m² es de $277 M COP sin IVA. Incluye el canon de entrada ($65 M), la obra, los equipos, el inventario inicial, los preoperativos y dos meses de capital de trabajo.",
    },
    {
      q: "¿Tengo que saber de repostería?",
      a: "No. La planta Beiked hace la producción compleja y te entrega las galletas congeladas listas para hornear, las mezclas de gelato y el empaque. Tu equipo hornea en tandas cortas, manteca el gelato y vende. La central capacita en horneado, mantecado y servicio.",
    },
    {
      q: "¿Qué pagos recurrentes hay?",
      a: "Una regalía operativa del 5% y un fondo de publicidad del 2%, ambos sobre la venta neta. El producto se compra a la planta con un precio de transferencia cost-plus auditable.",
    },
    {
      q: "¿En cuánto tiempo se recupera la inversión?",
      a: "El modelo proyecta entre 17 y 25 meses, incluida la curva de arranque, según el escenario. Son proyecciones: la venta de cada local depende de su ubicación, su operación y su mix de canales.",
    },
    {
      q: "¿Dónde puedo abrir?",
      a: "Buscamos locales en centro comercial, en primer piso. La prioridad es Bogotá y la Sabana (Chía y Cajicá). También Medellín, Barranquilla, Bucaramanga, Cartagena, Ibagué y Montería, con socios locales. Fuera de Colombia, los mercados prioritarios son Panamá, Ecuador, Venezuela, Costa Rica y España. Estamos abiertos a otras propuestas; la central aprueba cada ubicación.",
    },
    {
      q: "¿Qué apoyo recibo de la central?",
      a: "Selección y aprobación del local, diseño del punto, lista de equipamiento, licencias, plan de lanzamiento, capacitación, manuales y soporte continuo.",
    },
  ],

  disclaimer:
    "Cifras en pesos colombianos, sin IVA, del modelo de viabilidad financiera v2.0 (octubre de 2026), construido sobre el estado de resultados real por punto de abril a septiembre de 2026 y el costeo de producto de septiembre de 2026. Son proyecciones y no constituyen garantía de resultados; la venta de cada local depende de su ubicación, operación y mix de canales. Esta página es informativa y no reemplaza la Circular de Oferta de Franquicia ni el contrato.",

  /* ── application form (live mode) ─────────────────────────────────────── */
  cities: ["Bogotá", "Chía", "Cajicá", "Medellín", "Barranquilla", "Bucaramanga", "Cartagena", "Ibagué", "Montería", "Otra ciudad"],
  investmentRanges: [
    "Menos de $150 M",
    "$150 M – $280 M",
    "$280 M – $500 M",
    "Más de $500 M",
  ],
  referralOptions: [
    "Instagram / TikTok de Beiked",
    "Franquicias LATAM",
    "Un punto Beiked",
    "Recomendación",
    "Prensa",
    "Otro",
  ],
} as const;

export type BeikedContent = typeof BEIKED;
