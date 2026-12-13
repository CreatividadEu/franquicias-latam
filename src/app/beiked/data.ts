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
    mode: "prelaunch" as "prelaunch" | "live",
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
    eyebrow: "Franquicia Beiked · Bogotá · 2026",
    headline: "Las galletas rellenas de Bogotá, ahora en tu ciudad.",
    subhead:
      "Un local de 40 m² que hornea en punto, vende helado artesanal y recibe toda la materia prima lista desde nuestra planta.",
    primaryCta: "Aplica a la franquicia",
    secondaryCta: "Ver el modelo",
    stats: [
      { value: "10", label: "puntos propios en Bogotá" },
      { value: "24", label: "sabores, 12 en carta" },
      { value: "20–26%", label: "EBITDA proyectado" },
    ],
  },

  brand: {
    eyebrow: "01 · La marca",
    title: "Nacimos en pandemia para llevar felicidad a través de la repostería.",
    body: "Beiked es una marca bogotana de galletas rellenas, fundada por Estefanía Lattanzio. Sabores disruptivos, rellenos generosos y un lenguaje visual que se volvió viral: hoy es una de las marcas de galletas más reconocidas de la ciudad, con puntos en los centros comerciales de mayor tráfico y una planta propia que abastece toda la red.",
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
    stores: [
      "C.C. Palatino",
      "C.C. El Retiro · piso 1",
      "C.C. El Retiro · piso 3",
      "C.C. Salitre Plaza",
      "C.C. Santafé",
      "C.C. San Rafael",
      "C.C. Plaza Imperial",
      "Salvio 93",
      "Calle 90",
      "Distrito Salvaje",
    ],
    closing: "Una marca que la gente ya busca: el punto no tiene que explicar qué es Beiked, solo hornear.",
  },

  /**
   * The founder. Bio facts come from her interview in La República
   * (24 Nov 2026) and the Las2orillas profile; nothing here is invented.
   * The portrait is a still from Beiked's own Dec 2026 franchise shoot.
   */
  founder: {
    eyebrow: "02 · La fundadora",
    name: "Estefanía Lattanzio",
    role: "Fundadora y CEO de Beiked",
    title: "Empezó en la terraza de su mamá. Hoy lidera la expansión.",
    bio: [
      "Repostera empírica y administradora de empresas del CESA. Ha llevado a Beiked a colaborar con marcas como Alpina, Clinique (Black Honey) y Franuí.",
      "En 2020, en plena pandemia, empezó a hornear en la terraza de la casa de su mamá con los dos millones de pesos de su liquidación. La marca creció en redes, sobre todo en TikTok, donde ella misma prueba cada sabor y responde a la comunidad en cámara.",
      "Hoy Beiked tiene 10 puntos en Bogotá, planta propia y cerca de 40 colaboradores. Hornea más de 1.000 galletas al día y Estefanía lidera la expansión por franquicias, con la meta de crecer al menos 40% en 2027.",
    ],
    facts: [
      { value: "2020", label: "nace en pandemia" },
      { value: "+1.000", label: "galletas al día" },
      { value: "≈40", label: "colaboradores" },
    ],
    photo: {
      src: "/beiked/estefania-lattanzio.jpg",
      alt: "Estefanía Lattanzio, fundadora de Beiked, sonriendo en uno de sus puntos con un helado en la mano",
      width: 1080,
      height: 1350,
    },
    video: {
      id: "51t832h1ooU",
      kicker: "Entrevista · Skandia Colombia",
      title: "Money Mornings, T2 · Ep. 3: la historia de Beiked contada por Estefanía",
      source: "Money Mornings",
    },
    /** Shown above the Money Mornings interview; opens the post on Instagram. */
    reel: {
      url: "https://www.instagram.com/p/DdXal8ihwcb/",
      thumb: "/beiked/ig-bosstank.jpg",
      kicker: "Podcast · BossTank",
      title: "Lo que no le contaron de ser su propia jefe",
      source: "Con @alvarorodriguezf · Instagram",
    },
  },

  /** Third-party coverage. One short quote per outlet, linked to the source. */
  press: [
    {
      outlet: "La República",
      date: "Nov 2026",
      quote: "Hacemos más de 1.000 galletas diarias y esperamos crecer hasta 40% el próximo año",
      url: "https://www.larepublica.co/empresas/entrevista-con-estefania-lattanzio-fundadora-y-ceo-de-beiked-4530666",
    },
    {
      outlet: "Revista Diners",
      date: "",
      quote: "La reina de las galletas en Bogotá",
      url: "https://revistadiners.com.co/estilo-de-vida/gastronomia/144383_galletas-en-bogota/",
    },
    {
      outlet: "Las2orillas",
      date: "",
      quote: "Una de las galletas más famosas de Bogotá",
      url: "https://www.las2orillas.co/por-que-las-galletas-beiked-se-han-convertido-en-una-de-las-galletas-mas-famosas-de-bogota/",
    },
  ],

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

  collabs: ["Alpina · Parmesano", "Clinique · Black Honey", "Franuí"],

  /** The collabs as posted on Instagram (@_beiked), embedded under the founder block. */
  collabPosts: [
    {
      code: "Ddt9lx7xSR5",
      label: "Collab · Alpina",
      thumb: "/beiked/ig-collab-alpina.jpg",
      alt: "Galletas Tarta Vasca × Parmesano Alpina con la caja de la edición especial",
      width: 640,
      height: 853,
    },
    {
      code: "DbWRjZ0x46V",
      label: "Collab · Clinique",
      thumb: "/beiked/ig-collab-clinique.jpg",
      alt: "Masa de doble chocolate de la galleta Black Honey, collab de Clinique y Beiked",
      width: 640,
      height: 1136,
    },
    {
      code: "DayN53alN45",
      label: "Collab · Franuí",
      thumb: "/beiked/ig-collab-franui.jpg",
      alt: "Kit de la collab Franuí × Beiked: lonchera, termo, galleta, llavero y potes Franuí",
      width: 640,
      height: 853,
    },
  ],

  /** Beiked's own TikToks (@_beiked). Click-to-play: nothing loads until tapped. */
  videos: {
    eyebrow: "03 · La audiencia",
    title: "Cada sabor nuevo se estrena en cámara.",
    body: "Beiked creció sin pauta masiva: cada lanzamiento de sabor se prueba en cámara y la comunidad opina. Cada apertura se lanza con campaña en esas mismas redes.",
    items: [
      {
        id: "7434333350099193143",
        kicker: "Estefanía responde",
        title: "«¿Me fui a Nueva York a copiarme?»",
        tone: "rubine",
      },
      {
        id: "7385308260267609349",
        kicker: "Laaa prueba de calidad",
        title: "Los sabores del mes, probados en cámara",
        tone: "yellow",
      },
      {
        id: "7336009245579562245",
        kicker: "Laaa prueba de calidad",
        title: "¿Cuál galleta ganó esta vez?",
        tone: "pink",
      },
      {
        id: "7410230916460694789",
        kicker: "Lanzamiento",
        title: "«La tienen que probar, confíen»",
        tone: "ink",
      },
    ],
  },

  product: {
    eyebrow: "04 · El producto",
    title: "120 gramos, rellena y horneada al momento.",
    body: "La planta Beiked produce la masa y los rellenos; el punto hornea en tandas cortas y vende caliente. Cada sabor está costeado al gramo: el franquiciado recibe un producto con costo de materia prima conocido y margen bruto protegido.",
    price: { value: "$14.900", label: "por galleta en carta" },
    priceHealthy: { value: "$18.900", label: "línea Healthy" },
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
    seasonalFlavors: ["Franuí", "Red Velvet Bomb", "Tarta Vasca × Parmesano"],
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
        src: "/beiked/gal-losh-kinder.jpg",
        alt: "Vaso de helado de Kinder Bueno con trozos de chocolate",
        caption: "Helados · Kinder Bueno",
      },
      {
        src: "/beiked/gal-smores.jpg",
        alt: "Galleta de chocolate S'mores abierta con las manos, con malvavisco tostado y chocolate derretido",
        caption: "S'mores",
      },
      {
        src: "/beiked/gal-losh-pistacho.jpg",
        alt: "Vaso de helado de pistacho con pistachos tostados alrededor",
        caption: "Helados · Pistacho",
      },
    ],
    rotation:
      "La carta rota por temporada para sostener la novedad en redes. El franquiciado no desarrolla producto: lo recibe listo.",
    extras: [
      {
        title: "+ Helado",
        body: "Gelato artesanal con mantecador propio: el segundo motor de venta del local.",
      },
      {
        title: "+ Café",
        body: "Máquina en comodato: ticket más alto, sin CAPEX.",
      },
    ],
  },

  format: {
    eyebrow: "05 · El formato franquiciado",
    tag: "Local de 40 m²",
    title: "La planta produce. Tú horneas y vendes.",
    body: "Replica la estructura real de nuestros puntos de mayor venta: dos vendedores que hornean y atienden, un horno de hornear y uno de calentar, vitrina de helados y mantecador, salón pequeño con mesas. Toda la complejidad de producción queda en la planta Beiked.",
    steps: [
      {
        n: "1",
        title: "Planta Beiked",
        body: "Masa, rellenos y empaque de marca para el 95% de lo que vende el punto, con precio de transferencia cost-plus auditable.",
      },
      {
        n: "2",
        title: "Tu local",
        body: "Hornea en tandas cortas, manteca el helado y vende. Compras locales mínimas, de proveedores aprobados.",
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

  investment: {
    eyebrow: "06 · La inversión",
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
      ["Vitrina de helados y exhibición", "30,0"],
      ["Mantecador de helado", "30,0"],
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
    eyebrow: "07 · El retorno",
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
    eyebrow: "07 · Dónde abrimos",
    title: "Bogotá, la Sabana y cuatro capitales.",
    body: "La planta abastece a diario Bogotá y la Sabana. En las capitales regionales entramos con un socio local que conoce su ciudad y sus centros comerciales.",
    groups: [
      {
        tag: "Unidad a unidad",
        cities: ["Bogotá", "Chía", "Cajicá"],
        note: "Dentro de la ruta de despacho de la planta.",
      },
      {
        tag: "Con socio local",
        cities: ["Medellín", "Barranquilla", "Ibagué", "Montería"],
        note: "Operadores con equipo propio en su ciudad.",
      },
    ],
  },

  support: {
    eyebrow: "08 · Lo que recibes",
    title: "Tú pones el local y las ganas. Nosotros, todo lo demás.",
    items: [
      {
        title: "Producto listo desde planta",
        body: "Masa, rellenos y empaque de marca para toda la carta, con precio de transferencia cost-plus auditable y entrega programada.",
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
      a: "No. La planta Beiked produce la masa, los rellenos y el empaque. Tu equipo hornea en tandas cortas, manteca el helado y vende. La central capacita en horneado, mantecado y servicio.",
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
      a: "Buscamos locales en centro comercial, en primer piso. La prioridad es Bogotá y la Sabana (Chía y Cajicá). También Medellín, Barranquilla, Ibagué y Montería, con socios locales. La central aprueba cada ubicación.",
    },
    {
      q: "¿Qué apoyo recibo de la central?",
      a: "Selección y aprobación del local, diseño del punto, lista de equipamiento, licencias, plan de lanzamiento, capacitación, manuales y soporte continuo.",
    },
  ],

  disclaimer:
    "Cifras en pesos colombianos, sin IVA, del modelo de viabilidad financiera v2.0 (octubre de 2026), construido sobre el estado de resultados real por punto de abril a septiembre de 2026 y el costeo de producto de septiembre de 2026. Son proyecciones y no constituyen garantía de resultados; la venta de cada local depende de su ubicación, operación y mix de canales. Esta página es informativa y no reemplaza la Circular de Oferta de Franquicia ni el contrato.",

  /* ── application form (live mode) ─────────────────────────────────────── */
  cities: ["Bogotá", "Chía", "Cajicá", "Medellín", "Barranquilla", "Ibagué", "Montería", "Otra ciudad"],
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
