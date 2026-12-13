// Beiked — local 40 m² (as built). Geometry from the Sona Arquitectura plan (21/10/2024, p.11);
// finishes, fixtures and signage matched to photographs of the built store (Dec 2026).
// Plan scale verified against the labelled ice-cream display (168 × 100 cm) → 3.68 px/cm at 150 dpi.
// World axes: x = length (0 = outer face of rear wall → 9.11 = mall storefront),
//             z = width  (0 = outer face of north wall → 4.53 = outer face of south wall),
//             y = up (0 = finished floor of the sales area).
// North = back bar with the oak-framed neon niche. South = wall bench with yellow stools.

export const PLAN = {
  outer: { x0: 0, x1: 9.11, z0: 0, z1: 4.53 },
  ceiling: 3.45, // exposed slab, painted yellow
  wallT: 0.106,

  rearIn: 0.106,
  northIn: 0.348,
  southIn: 4.42,

  // oak-framed recess behind the back bar: glossy white vertical tile, oak shelf with boxes, neon on acrylic
  niche: { x0: 3.55, x1: 7.84, zBack: 0.117, y0: 0.9, y1: 2.72, frame: 0.1, shelfY: 1.5 },
  neon: { x: 5.35, y: 2.12, w: 1.27 },

  // partition to the back-of-house: staff door, menu lightbox, large oak-gridded mirror
  partition: { x0: 2.53, x1: 2.62, doorZ0: 0.82, doorZ1: 1.67, mirrorZ0: 1.75, mirrorZ1: 4.38, mirrorY0: 0.95, mirrorY1: 2.88, menuZ0: 0.4, menuZ1: 0.78 },
  boh: { floor: 0.2, x0: 0.106, x1: 2.53 }, // back-of-house: closed, not part of the walkthrough

  facade: { x: 8.86, t: 0.24, openZ0: 0.46, openZ1: 4.3, openH: 2.75, fasciaTop: 3.85, top: 4.1 },
  logo: { z: 3.32, y: 3.33, w: 1.34 },

  backBar: { x0: 2.68, x1: 8.58, zFront: 0.8, h: 0.9 },
  counter: { x0: 3.11, x1: 8.6, z0: 1.83, z1: 2.68, h: 1.05, shortX0: 7.9, shortZ0: 0.8 },
  gelato: { x0: 5.05, x1: 6.74, z0: 1.69, z1: 2.68, h: 1.32 },
  espresso: { x0: 3.0, x1: 3.62, z0: 0.3, z1: 0.78 },
  ovens: [5.95, 6.68],

  bench: { x0: 2.95, x1: 8.55, z0: 4.12, h: 1.05 },
  stools: [3.45, 4.3, 5.15, 6.0, 6.85, 7.7],

  gantry: { x: 8.2, z0: 0.84, z1: 2.13, xL: 7.0, y: 1.78 },
};

export const FACTS = { outerL: 9.1, outerW: 4.5, area: 41, gelatoW: 168 };

// Navigation graph — eye height 1.6 m.
export const NODES = [
  { id: 'fachada', label: 'Fachada', sub: 'Frente sobre el corredor', pos: [12.9, 1.55, 2.45], yaw: 90, pitch: 2, fov: 62 },
  { id: 'acceso', label: 'Acceso', sub: 'Galletas bajo campanas doradas', pos: [8.35, 1.6, 3.45], yaw: 58, pitch: -7, fov: 62 },
  { id: 'barra', label: 'Barra', sub: 'Neón, cajas y helados', pos: [5.45, 1.6, 3.85], yaw: 2, pitch: -1, fov: 62 },
  { id: 'comedor', label: 'Barra lateral', sub: 'Banca en madera y espejo', pos: [6.8, 1.6, 3.2], yaw: 94, pitch: 2, fov: 66 },
  { id: 'tras-barra', label: 'Tras barra', sub: 'Hornos y café a la vista', pos: [4.6, 1.6, 1.3], yaw: 236, pitch: -8, fov: 64 },
];

export const EDGES = [
  ['fachada', 'acceso', [[9.6, 1.6, 3.1]]],
  ['acceso', 'barra', []],
  ['acceso', 'comedor', []],
  ['barra', 'comedor', []],
  ['barra', 'tras-barra', [[3.5, 1.6, 3.35], [2.88, 1.6, 2.6], [2.88, 1.6, 1.9], [3.25, 1.6, 1.3]]],
];

// Hotspot copy only states what the plan and the store photos show.
export const HOTSPOTS = [
  { id: 'neon', node: ['barra', 'acceso'], pos: [5.35, 2.43, 0.24], title: 'Letrero de neón', spec: 'Neón sobre acrílico · nicho en madera', body: 'El logo en neón blanco preside la barra, sobre baldosín blanco brillante enmarcado en madera clara.' },
  { id: 'cajas', node: ['barra', 'acceso'], pos: [7.1, 1.82, 0.26], title: 'Cajas a la vista', spec: 'Repisa de madera iluminada', body: 'Las cajas rosadas y rojas de Beiked se apilan sobre la repisa: el empaque también es vitrina.' },
  { id: 'galletas', node: ['acceso', 'fachada', 'barra'], pos: [8.2, 1.52, 1.5], title: 'Vitrina de galletas', spec: 'Campanas doradas siempre encendidas', body: 'Las lámparas de calor mantienen las galletas tibias todo el día, a la vista desde el corredor.' },
  { id: 'helados', node: ['barra', 'tras-barra'], pos: [5.9, 1.42, 2.4], title: 'Vitrina de helados', spec: '168 cm · doble fila de sabores', body: 'Vitrina de helado al centro de la barra, entre la caja y las galletas.' },
  { id: 'hornos', node: ['barra', 'tras-barra'], pos: [6.32, 1.28, 0.5], title: 'Horneado en barra', spec: 'Hornos de convección a la vista', body: 'Las galletas se hornean detrás del mostrador, frente al cliente.' },
  { id: 'banca', node: ['comedor', 'barra', 'acceso'], pos: [5.6, 1.2, 4.24], title: 'Barra lateral', spec: 'Banca en madera · butacas amarillas', body: 'Una barra larga anclada al muro, con estructura y butacas en metal amarillo.' },
  { id: 'espejo', node: ['comedor'], pos: [2.66, 1.95, 3.05], title: 'Muro de espejo', spec: 'Retícula en madera', body: 'El espejo con divisiones en madera duplica visualmente el local.' },
  { id: 'techo', node: ['comedor', 'acceso'], pos: [6.3, 2.62, 3.4], title: 'Techo amarillo', spec: 'Lámparas cilíndricas en tela', body: 'Estructura y tuberías a la vista pintadas en amarillo, con lámparas de tela a lo largo del local.' },
  { id: 'logo', node: ['fachada'], pos: [9.15, 3.62, 3.32], title: 'Fachada', spec: 'Logo rojo iluminado · panel ranurado', body: 'El logo retroiluminado sobre panel blanco ranurado identifica el local desde el corredor.' },
  { id: 'zocalo', node: ['fachada', 'acceso'], pos: [8.66, 0.2, 2.2], title: 'Luz bajo la barra', spec: 'LED cálido en el zócalo', body: 'La barra flota sobre una línea de luz cálida que se ve desde el corredor.' },
  { id: 'pantalla', node: ['fachada', 'acceso'], pos: [8.5, 2.12, 0.79], title: 'Menú digital', spec: 'Pantalla vertical en el acceso', body: 'La carta de helados y galletas, visible desde el corredor.' },
];

export const TOUR = ['fachada', 'acceso', 'barra', 'tras-barra', 'comedor', '@plan'];

// Photoreal layer (Cycles): one cube panorama per node as a 3×2 atlas, plus a dollhouse still for lite plan view.
// Faces: hi = 1536 px (desktop), lo = 1024 px (phones). Still: the plan-mode orbit camera at rest.
export const PHOTO = {
  hi: 1536, lo: 1024,
  still: { pos: [11.0020, 8.0968, 11.0473], target: [4.9, 0.1, 2.5], fov: 38, aspect: 1.6 },
};
