/* Mood en Parque Caracolí: lógica del recorrido.
   Script plano, sin dependencias ni build. Todo el texto visible vive en index.html,
   salvo lo que cambia al jugar (momentos del día, vistas del visor y frases del resumen). */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
  const CLAVE = 'mood-caracoli-v1';
  const miles = (n) => n.toLocaleString('es-CO');

  /* ---------- Contenido ---------- */

  const PARADAS = [
    { id: 'p1', premio: 'granola', nombre: 'el día en Mood' },
    { id: 'p2', premio: 'pistacho', nombre: 'arma tu mood' },
    { id: 'p3', premio: 'fresa', nombre: 'la isla en tu pasillo' },
    { id: 'p4', premio: 'arándanos', nombre: 'adivina la cifra' },
    { id: 'p5', premio: 'avellana', nombre: 'match con Caracolí' },
  ];

  const MOMENTOS = [
    {
      desde: 10, img: 'img/cut_latte1.webp', w: 330, h: 430, alt: 'Iced latte de Mood',
      tit: 'Café de especialidad y parfaits',
      desc: 'Americano, cappuccino e iced lattes de Biscoff, pistacho y Kinder. Parfaits como primer snack del día.',
      quien: 'Para quien llega temprano a hacer vueltas y quiere empezar bien.',
    },
    {
      desde: 12, img: 'img/cut_bowl_mano.webp', w: 700, h: 558, alt: 'Bowl de Mood con granola y chocolate, servido en la mano',
      tit: 'Bowls de yogurt griego y açaí',
      desc: 'Con fruta fresca, granola y frutos secos. Un almuerzo ligero o el cierre dulce después de la zona de comidas.',
      quien: 'Para quien almuerza en el centro comercial y busca algo que no pese.',
    },
    {
      desde: 15, img: 'img/prod_waffle.webp', w: 410, h: 615, alt: 'Bubble waffle con toppings en vaso Mood',
      tit: 'Fresas, bubble waffles y shakes',
      desc: 'El snack de la tarde, personalizado en la barra de toppings. Chai o iced latte para acompañar.',
      quien: 'Para las familias y los amigos que pasean por el centro comercial.',
    },
    {
      desde: 18, img: 'img/cut_vaso_acai.webp', w: 578, h: 793, alt: 'Postre congelado de Mood con topping de pistacho',
      tit: 'Postres congelados sin azúcar añadida',
      desc: 'Sabores de temporada como maracumango, pistacho y vainilla francesa. Y un affogato para cerrar el día.',
      quien: 'Para el antojo de la noche, sin salirse del plan.',
    },
  ];

  const BASES = {
    yogurt: { nombre: 'Yogurt griego', img: 'img/swirl_yogurt.webp', mood: 'ligero' },
    pistacho: { nombre: 'Pistacho', img: 'img/swirl_pistacho.webp', mood: 'curioso' },
    mix: { nombre: 'Mood Mix', img: 'img/swirl_mix.webp', mood: 'indeciso y feliz' },
    acai: { nombre: 'Açaí', img: 'img/swirl_acai.webp', mood: 'con energía' },
  };

  // Cada topping se dibuja como grupos de trocitos: cantidad, colores, ancho, alto y radio.
  const TOPS = {
    granola: { nombre: 'granola', bits: [{ n: 11, c: ['#C89B5A', '#B8833F', '#E0BC7C'], w: [9, 13], h: [8, 11], r: '38%' }] },
    fruta: {
      nombre: 'fruta fresca',
      bits: [
        { n: 5, c: ['#D8546A', '#C8415A'], w: [14, 17], h: [13, 16], r: '55% 55% 65% 65%' },
        { n: 6, c: ['#3F3D73', '#4A4A8C'], w: [10, 12], h: [10, 12], r: '50%' },
      ],
    },
    biscoff: { nombre: 'crumble de galleta Biscoff', bits: [{ n: 12, c: ['#B9783F', '#A6652E', '#C98B52'], w: [7, 12], h: [6, 9], r: '3px' }] },
    wafer: {
      nombre: 'pistacho wafer',
      bits: [
        { n: 6, c: ['#E7D9A8', '#DCC98C'], w: [14, 18], h: [6, 8], r: '2px' },
        { n: 6, c: ['#9DB05A', '#8AA04A'], w: [8, 11], h: [7, 9], r: '40%' },
      ],
    },
    avellana: { nombre: 'avellana crunchy', bits: [{ n: 9, c: ['#8A5A3C', '#A9744F', '#74482D'], w: [10, 13], h: [10, 13], r: '50%' }] },
    dpistacho: {
      nombre: 'Dubai pistacho',
      bits: [
        { n: 12, c: ['#D2A93A', '#C39A2B'], w: [16, 22], h: [3, 3], r: '2px' },
        { n: 6, c: ['#7FA046', '#8FB052'], w: [8, 10], h: [8, 10], r: '50%' },
      ],
    },
    dcaramel: {
      nombre: 'Dubai caramel',
      bits: [
        { n: 12, c: ['#D2A93A', '#C39A2B'], w: [16, 22], h: [3, 3], r: '2px' },
        { n: 6, c: ['#B8701F', '#C98A2B'], w: [9, 12], h: [8, 10], r: '45%' },
      ],
    },
  };

  // Los puntos (pins) van en porcentaje del render recortado a 5:4.
  const FORMATOS = {
    abierta: {
      nombre: 'Isla abierta',
      vistas: [
        {
          id: 'v_abierta_superior', cap: 'vista superior',
          alt: 'Render de la isla abierta de Mood vista desde arriba: barra de toppings, dos máquinas de servido y punto de pago',
          pins: [
            { x: 54, y: 49, t: 'Barra de toppings a la vista: fruta, granola y frutos secos son lo primero que ve quien pasa.' },
            { x: 69, y: 34, t: 'Dos máquinas que sirven al momento.' },
            { x: 30, y: 37, t: 'Punto de pago con pantalla hacia el cliente.' },
          ],
        },
        {
          id: 'v_abierta_columna', cap: 'vista desde el pasillo',
          alt: 'Render de la isla abierta de Mood junto a una columna forrada con la marca',
          pins: [
            { x: 64, y: 22, t: 'Si el punto tiene columna, se viste con la marca y se ve desde lejos.' },
            { x: 54, y: 60, t: 'Frente acanalado azul con marco de madera y logo en volumen.' },
            { x: 46, y: 77, t: 'Luz perimetral en la base: la isla parece flotar sobre el piso.' },
          ],
        },
        {
          id: 'v_abierta_aerea', cap: 'vista aérea con mesas',
          alt: 'Render aéreo de la isla Mood rodeada de mesas y sillas azules',
          pins: [
            { x: 48, y: 56, t: 'Prototipo de 4,00 × 2,50 m: 10 m² de isla.' },
            { x: 84, y: 40, t: 'Si el espacio lo permite, mesas alrededor para quedarse.' },
          ],
        },
        {
          id: 'v_abierta_share', cap: 'cápsula Share the mood',
          alt: 'Render lateral de la isla Mood con el aro de madera Share the mood y su asiento',
          pins: [
            { x: 35, y: 62, t: 'La cápsula fotogénica: un aro con asiento, hecho para la foto y para compartirla.' },
          ],
        },
      ],
    },
    marquesina: {
      nombre: 'Isla con marquesina',
      vistas: [
        {
          id: 'v_marquesina_frontal', cap: 'vista frontal',
          alt: 'Render frontal de la isla Mood con marquesina blanca y logo iluminado encima',
          pins: [
            { x: 50, y: 11, t: 'Logo iluminado sobre la marquesina: la isla se ubica desde el otro extremo del pasillo.' },
            { x: 55, y: 50, t: 'Pantallas de menú con producto y sabores de temporada.' },
            { x: 62, y: 70, t: 'Barra de toppings protegida y a la vista.' },
          ],
        },
        {
          id: 'v_marquesina_perspectiva', cap: 'vista en perspectiva',
          alt: 'Render en perspectiva de la isla Mood con marquesina, lámparas colgantes y aro Share the mood',
          pins: [
            { x: 46, y: 29, t: 'La marquesina le da techo propio a la isla y enmarca la operación.' },
            { x: 61, y: 46, t: 'Lámparas de vidrio que le dan calidez al punto.' },
            { x: 17, y: 72, t: 'La cápsula Share the mood también cabe en este formato.' },
          ],
        },
      ],
    },
    barra: {
      nombre: 'Isla con barra alta',
      vistas: [
        {
          id: 'v_barra_alta', cap: 'vista desde el pasillo',
          alt: 'Render de la isla Mood con estantería posterior y barra alta con tres sillas',
          pins: [
            { x: 86, y: 55, t: 'Barra alta con sillas: un lugar para quedarse sin salir del pasillo.' },
            { x: 73, y: 30, t: 'Estantería con arcos para exhibir ingredientes y producto.' },
          ],
        },
        {
          id: 'v_barra_posterior', cap: 'vista posterior',
          alt: 'Render aéreo de la isla Mood con estantería posterior, barra de toppings y aro Share the mood',
          pins: [
            { x: 28, y: 26, t: 'La estantería posterior también es un muro de marca hacia el pasillo.' },
            { x: 72, y: 50, t: 'Barra de toppings a la vista.' },
            { x: 16, y: 56, t: 'Cápsula Share the mood integrada a la isla.' },
          ],
        },
      ],
    },
  };

  const ZONAS = {
    plazoleta: { nombre: 'Plazoleta central', frase: 'en la plazoleta central' },
    pasillo: { nombre: 'Pasillo principal', frase: 'en el pasillo principal' },
    comidas: { nombre: 'Junto a la zona de comidas', frase: 'junto a la zona de comidas' },
    acceso: { nombre: 'Cerca de un acceso', frase: 'cerca de un acceso' },
  };

  /* ---------- Estado ---------- */

  const estadoInicial = () => ({
    done: [],
    momentos: [0],
    mood: { base: 'mix', tops: [], vaso: 'vaso', servido: false },
    isla: { formato: 'abierta', vista: 0, vistas: ['v_abierta_superior'], zona: null },
    quiz: [null, null, null], // null = sin revelar, -1 = saltada, n = apuesta
    match: [],
  });

  function leer() {
    const base = estadoInicial();
    try {
      const g = JSON.parse(localStorage.getItem(CLAVE) || 'null');
      if (!g || typeof g !== 'object') return base;
      const ids = PARADAS.map((p) => p.id);
      if (Array.isArray(g.done)) base.done = g.done.filter((d) => ids.includes(d));
      if (Array.isArray(g.momentos)) base.momentos = [...new Set([0, ...g.momentos.filter((m) => m >= 0 && m <= 3)])];
      if (g.mood && BASES[g.mood.base]) {
        base.mood.base = g.mood.base;
        base.mood.tops = (g.mood.tops || []).filter((t) => TOPS[t]).slice(0, 3);
        base.mood.vaso = g.mood.vaso === 'comestible' ? 'comestible' : 'vaso';
        base.mood.servido = !!g.mood.servido && base.mood.tops.length > 0;
      }
      if (g.isla && FORMATOS[g.isla.formato]) {
        base.isla.formato = g.isla.formato;
        base.isla.vista = Math.min(Math.max(0, g.isla.vista | 0), FORMATOS[g.isla.formato].vistas.length - 1);
        if (Array.isArray(g.isla.vistas)) base.isla.vistas = g.isla.vistas.filter((v) => typeof v === 'string').slice(0, 8);
        base.isla.zona = ZONAS[g.isla.zona] ? g.isla.zona : null;
      }
      if (Array.isArray(g.quiz) && g.quiz.length === 3) base.quiz = g.quiz.map((v) => (typeof v === 'number' ? v : null));
      if (Array.isArray(g.match)) base.match = g.match.filter((i) => i >= 0 && i <= 3);
    } catch (e) { /* sin almacenamiento: el recorrido funciona igual, solo no se recuerda */ }
    return base;
  }

  let estado = leer();
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (e) { /* idem */ } };

  /* ---------- Utilidades ---------- */

  const juntar = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}`);

  function ir(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: sinMovimiento.matches ? 'auto' : 'smooth', block: 'start' });
  }

  let relojToast;
  function avisar(texto) {
    const t = $('#toast');
    t.textContent = texto;
    t.classList.add('on');
    clearTimeout(relojToast);
    relojToast = setTimeout(() => t.classList.remove('on'), 3200);
  }

  // Cambia una imagen con un fundido corto; sin animación si el visitante la desactivó.
  function cambiarImagen(img, datos) {
    const aplicar = () => {
      img.src = datos.src;
      img.alt = datos.alt;
      if (datos.w) { img.width = datos.w; img.height = datos.h; }
    };
    if (sinMovimiento.matches || img.getAttribute('src') === datos.src) { aplicar(); return; }
    img.classList.add('sale');
    setTimeout(() => {
      const listo = () => img.classList.remove('sale');
      img.addEventListener('load', listo, { once: true });
      img.addEventListener('error', listo, { once: true });
      aplicar();
      if (img.complete) listo();
    }, 190);
  }

  function contar(el, hasta, prefijo) {
    if (sinMovimiento.matches) { el.textContent = prefijo + miles(hasta); return; }
    const t0 = performance.now(), dur = 900;
    const paso = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      const suave = 1 - Math.pow(1 - k, 3);
      el.textContent = prefijo + miles(Math.round(hasta * suave));
      if (k < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }

  // Aleatorio con semilla: cada topping cae siempre en los mismos puntos.
  function azar(semilla) {
    let a = semilla >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const semillaDe = (txt) => [...txt].reduce((s, c) => (Math.imul(s, 31) + c.charCodeAt(0)) >>> 0, 7);

  /* ---------- Progreso: barra de toppings ---------- */

  function pintarProgreso() {
    const n = estado.done.length;
    $('#hud-n').textContent = n;
    PARADAS.forEach((p, i) => {
      const hecho = estado.done.includes(p.id);
      const bowl = $(`.bowl[data-parada="${p.id}"]`);
      bowl.classList.toggle('lleno', hecho);
      bowl.setAttribute('aria-label', `Parada ${i + 1}, ${p.nombre}: ${hecho ? 'completa, ganaste ' + p.premio : 'pendiente'}`);
      const chip = $(`.premio[data-premio="${p.id}"]`);
      chip.classList.toggle('ganado', hecho);
      $('span', chip).textContent = `${hecho ? 'Ganaste' : 'Premio'}: ${p.premio}`;
    });
    pintarResumen();
  }

  function completar(id) {
    if (estado.done.includes(id)) return;
    estado.done.push(id);
    guardar();
    pintarProgreso();
    const p = PARADAS.find((x) => x.id === id);
    if (estado.done.length === PARADAS.length) {
      avisar('Barra completa. Caracolí ya entró en el mood.');
      fiesta();
    } else {
      avisar(`Ganaste ${p.premio} para tu barra de toppings.`);
    }
  }

  /* ---------- Parada 1: el reloj del día ---------- */

  const dia = (() => {
    const caja = $('#dia'), reloj = $('#reloj'), botones = $$('.dia-mom');
    let actual = 0;
    const momentoDe = (v) => (v >= 18 ? 3 : v >= 15 ? 2 : v >= 12 ? 1 : 0);
    const hora = (v) => {
      const h = Math.floor(v);
      return `${h > 12 ? h - 12 : h}:${v % 1 ? '30' : '00'} ${h < 12 ? 'a. m.' : 'p. m.'}`;
    };

    function pintar(v, delVisitante) {
      const m = momentoDe(v);
      $('#dia-hora').textContent = hora(v);
      reloj.setAttribute('aria-valuetext', hora(v));
      if (m !== actual) {
        actual = m;
        const d = MOMENTOS[m];
        caja.dataset.mom = m;
        $('#dia-tit').textContent = d.tit;
        $('#dia-desc').textContent = d.desc;
        $('#dia-quien').textContent = d.quien;
        cambiarImagen($('#dia-img'), { src: d.img, alt: d.alt, w: d.w, h: d.h });
      }
      if (delVisitante && !estado.momentos.includes(m)) { estado.momentos.push(m); guardar(); }
      botones.forEach((b, i) => {
        b.setAttribute('aria-pressed', String(i === m));
        b.classList.toggle('visto', estado.momentos.includes(i));
      });
      const vistos = estado.momentos.length;
      $('#p1-prog').textContent = vistos >= 4 ? 'Viste los 4 momentos del día.' : `Viste ${vistos} de 4 momentos del día.`;
      if (vistos >= 4) completar('p1');
    }

    reloj.addEventListener('input', () => pintar(+reloj.value, true));
    botones.forEach((b) => b.addEventListener('click', () => {
      reloj.value = MOMENTOS[+b.dataset.mom].desde + 1;
      pintar(+reloj.value, true);
    }));
    return { pintar: () => { reloj.value = 10; actual = -1; pintar(10, false); } };
  })();

  /* ---------- Parada 2: arma tu mood ---------- */

  function fraseMood() {
    const m = estado.mood;
    const tops = m.tops.map((t) => TOPS[t].nombre);
    return `${BASES[m.base].nombre}${tops.length ? ' con ' + juntar(tops) : ''}, en ${m.vaso === 'comestible' ? 'vaso comestible de galleta' : 'vaso'}`;
  }

  const arma = (() => {
    const escena = $('#cup-scene'), capa = $('#tops-layer'), espiral = $('#swirl'), res = $('#arma-res'), servir = $('#servir');

    function grupoDe(clave) {
      const g = document.createElement('div');
      g.dataset.clave = clave;
      const r = azar(semillaDe(clave));
      let k = 0;
      TOPS[clave].bits.forEach((tipo) => {
        for (let i = 0; i < tipo.n; i++, k++) {
          const b = document.createElement('span');
          b.className = 'bit';
          // Zona en forma de cono: angosta arriba y más ancha hacia la mitad de la espiral.
          const t = r();
          const y = 7 + t * 50;
          const medio = 5 + t * 27;
          const x = 50 + (r() * 2 - 1) * medio;
          const w = tipo.w[0] + r() * (tipo.w[1] - tipo.w[0]);
          const h = tipo.h[0] + r() * (tipo.h[1] - tipo.h[0]);
          b.style.cssText = `left:calc(${x.toFixed(1)}% - ${(w / 2).toFixed(1)}px);top:${y.toFixed(1)}%;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;border-radius:${tipo.r};--c:${tipo.c[Math.floor(r() * tipo.c.length)]};rotate:${Math.round(r() * 180)}deg;animation-delay:${k * 22}ms`;
          g.appendChild(b);
        }
      });
      return g;
    }

    function pintar() {
      const m = estado.mood;
      $$('.base').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.base === m.base)));
      $$('[data-top]').forEach((b) => b.setAttribute('aria-pressed', String(m.tops.includes(b.dataset.top))));
      $$('[data-vaso]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.vaso === m.vaso)));
      escena.dataset.vaso = m.vaso;
      cambiarImagen(espiral, { src: BASES[m.base].img, alt: `Postre congelado ${BASES[m.base].nombre} servido en espiral` });
      // Solo se agregan o quitan los grupos que cambiaron, para no repetir la caída de los demás.
      $$('[data-clave]', capa).forEach((g) => { if (!m.tops.includes(g.dataset.clave)) g.remove(); });
      m.tops.forEach((t) => { if (!$(`[data-clave="${t}"]`, capa)) capa.appendChild(grupoDe(t)); });
      servir.disabled = m.tops.length === 0;
      servir.textContent = m.servido ? 'Servir otra vez' : 'Servir mi mood';
      res.textContent = '';
      const titulo = document.createElement('b');
      if (!m.tops.length) {
        titulo.textContent = BASES[m.base].nombre;
        res.append(titulo, 'Suma al menos un topping para servir.');
      } else {
        titulo.textContent = m.servido ? `Estás en mood ${BASES[m.base].mood}` : 'Listo para servir';
        res.append(titulo, fraseMood() + '.');
      }
      pintarResumen();
    }

    $$('.base').forEach((b) => b.addEventListener('click', () => { estado.mood.base = b.dataset.base; guardar(); pintar(); }));
    $$('[data-top]').forEach((b) => b.addEventListener('click', () => {
      const t = b.dataset.top, lista = estado.mood.tops;
      if (lista.includes(t)) lista.splice(lista.indexOf(t), 1);
      else if (lista.length >= 3) { avisar('Van 3 toppings. Quita uno para cambiarlo.'); return; }
      else lista.push(t);
      if (!lista.length) estado.mood.servido = false;
      guardar(); pintar();
    }));
    $$('[data-vaso]').forEach((b) => b.addEventListener('click', () => { estado.mood.vaso = b.dataset.vaso; guardar(); pintar(); }));
    servir.addEventListener('click', () => {
      estado.mood.servido = true;
      guardar();
      escena.classList.remove('servido');
      void escena.offsetWidth; // reinicia la animación
      escena.classList.add('servido');
      pintar();
      completar('p2');
    });
    return { pintar: () => { capa.textContent = ''; pintar(); } };
  })();

  /* ---------- Parada 3: visor de renders ---------- */

  const visor = (() => {
    const marco = $('#visor-frame'), img = $('#visor-img'), pins = $('#pins'), minis = $('#thumbs');
    const vistas = () => FORMATOS[estado.isla.formato].vistas;

    function cerrarPins() { $$('.pin', pins).forEach((p) => p.setAttribute('aria-expanded', 'false')); }

    function pintarPins(v) {
      pins.textContent = '';
      v.pins.forEach((p) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `pin${p.x > 64 ? ' der' : p.x < 36 ? ' izq' : ''}${p.y < 34 ? ' abajo' : ''}`;
        b.style.left = p.x + '%';
        b.style.top = p.y + '%';
        b.setAttribute('aria-expanded', 'false');
        b.setAttribute('aria-label', p.t);
        const tip = document.createElement('span');
        tip.className = 'pin-tip';
        tip.setAttribute('aria-hidden', 'true');
        tip.textContent = p.t;
        b.appendChild(tip);
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          const abierto = b.getAttribute('aria-expanded') === 'true';
          cerrarPins();
          b.setAttribute('aria-expanded', String(!abierto));
        });
        pins.appendChild(b);
      });
    }

    function pintarMinis() {
      minis.textContent = '';
      vistas().forEach((v, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'thumb';
        b.setAttribute('aria-label', `Ver ${v.cap}`);
        const m = document.createElement('img');
        m.src = `img/${v.id}_t.webp`; m.alt = ''; m.width = 220; m.height = 176; m.loading = 'lazy';
        b.appendChild(m);
        b.addEventListener('click', () => mostrar(i, true));
        minis.appendChild(b);
      });
    }

    function pintarChecks() {
      const n = Math.min(3, estado.isla.vistas.length);
      const ckV = $('#ck-vistas'), ckZ = $('#ck-zona');
      ckV.textContent = `Mira 3 vistas (${n} de 3)`;
      ckV.classList.toggle('ok', n >= 3);
      ckZ.textContent = estado.isla.zona ? `Ubicación: ${ZONAS[estado.isla.zona].nombre.toLowerCase()}` : 'Elige una ubicación';
      ckZ.classList.toggle('ok', !!estado.isla.zona);
      if (n >= 3 && estado.isla.zona) completar('p3');
    }

    function pintarZona() {
      const z = estado.isla.zona;
      $$('[data-zona]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.zona === z)));
      $('#visor-zona').hidden = !z;
      if (z) {
        $('#visor-zona-t').textContent = `Mood ${ZONAS[z].frase} de Parque Caracolí`;
        $('#visor-zona-c').textContent = ZONAS[z].nombre; // versión corta para pantallas angostas
      }
    }

    function mostrar(i, delVisitante) {
      const vs = vistas();
      i = (i + vs.length) % vs.length;
      estado.isla.vista = i;
      const v = vs[i];
      cambiarImagen(img, { src: `img/${v.id}.webp`, alt: v.alt });
      $('#visor-cap').textContent = `${FORMATOS[estado.isla.formato].nombre}, ${v.cap}.`;
      pintarPins(v);
      $$('.thumb', minis).forEach((b, k) => b.setAttribute('aria-current', String(k === i)));
      if (delVisitante && !estado.isla.vistas.includes(v.id)) estado.isla.vistas.push(v.id);
      if (delVisitante) guardar();
      pintarChecks();
      pintarResumen();
    }

    function pintarFormato() {
      $$('[data-formato]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.formato === estado.isla.formato)));
      pintarMinis();
    }

    $$('[data-formato]').forEach((b) => b.addEventListener('click', () => {
      if (estado.isla.formato === b.dataset.formato) return;
      estado.isla.formato = b.dataset.formato;
      pintarFormato();
      mostrar(0, true);
    }));
    $$('[data-zona]').forEach((b) => b.addEventListener('click', () => {
      estado.isla.zona = b.dataset.zona;
      guardar(); pintarZona(); pintarChecks(); pintarResumen();
    }));
    $('#v-prev').addEventListener('click', (e) => { e.stopPropagation(); mostrar(estado.isla.vista - 1, true); });
    $('#v-next').addEventListener('click', (e) => { e.stopPropagation(); mostrar(estado.isla.vista + 1, true); });
    marco.addEventListener('keydown', (e) => {
      if (e.target !== marco) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); mostrar(estado.isla.vista - 1, true); }
      if (e.key === 'ArrowRight') { e.preventDefault(); mostrar(estado.isla.vista + 1, true); }
      if (e.key === 'Escape') cerrarPins();
    });
    // Deslizar con el dedo o el mouse cambia de vista.
    let x0 = null;
    marco.addEventListener('pointerdown', (e) => { x0 = e.target.closest('button') ? null : e.clientX; });
    marco.addEventListener('pointerup', (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0;
      x0 = null;
      if (Math.abs(dx) > 48) mostrar(estado.isla.vista + (dx < 0 ? 1 : -1), true);
      else cerrarPins();
    });
    marco.addEventListener('pointercancel', () => { x0 = null; });
    document.addEventListener('click', (e) => { if (!e.target.closest('.pin')) cerrarPins(); });

    return { pintar: () => { pintarFormato(); pintarZona(); mostrar(estado.isla.vista, false); } };
  })();

  /* ---------- Carrusel de islas reales ---------- */

  (() => {
    const c = $('#carr');
    const mover = (dir) => c.scrollBy({ left: dir * Math.max(260, c.clientWidth * 0.7), behavior: sinMovimiento.matches ? 'auto' : 'smooth' });
    $('#c-prev').addEventListener('click', () => mover(-1));
    $('#c-next').addEventListener('click', () => mover(1));
    c.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); mover(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); mover(1); }
    });
  })();

  /* ---------- Parada 4: adivina la cifra ---------- */

  const quiz = (() => {
    const tarjetas = $$('.q');

    function revelar(i, animar) {
      const t = tarjetas[i], apuesta = estado.quiz[i];
      const cifra = $('.q-ans b', t), real = +cifra.dataset.real;
      t.classList.add('revelada');
      $('.q-rev', t).hidden = true;
      $('input', t).disabled = true;
      $('.q-ans', t).hidden = false;
      if (animar) contar(cifra, real, '+ de ');
      else cifra.textContent = '+ de ' + miles(real);
      let fb = '';
      if (apuesta > 0) {
        const razon = apuesta / real;
        fb = Math.abs(razon - 1) <= 0.12 ? 'Casi exacto.' : razon < 1 ? 'Son más de las que pensabas.' : 'Apuntaste alto.';
      }
      $('.q-fb', t).textContent = fb;
    }

    function cerrar() {
      if (estado.quiz.some((v) => v === null)) return;
      $('#cifras').hidden = false;
      $('#quiz-skip').hidden = true;
      completar('p4');
    }

    function pintar() {
      tarjetas.forEach((t, i) => {
        const inp = $('input', t), out = $('output', t);
        if (estado.quiz[i] === null) {
          t.classList.remove('revelada');
          $('.q-rev', t).hidden = false;
          inp.disabled = false;
          inp.value = inp.defaultValue;
          $('.q-ans', t).hidden = true;
        } else {
          if (estado.quiz[i] > 0) inp.value = estado.quiz[i];
          revelar(i, false);
        }
        out.textContent = miles(+inp.value);
      });
      const listo = !estado.quiz.some((v) => v === null);
      $('#cifras').hidden = !listo;
      $('#quiz-skip').hidden = listo;
    }

    tarjetas.forEach((t, i) => {
      const inp = $('input', t), out = $('output', t);
      inp.addEventListener('input', () => { out.textContent = miles(+inp.value); });
      $('.q-rev', t).addEventListener('click', () => {
        estado.quiz[i] = +inp.value;
        guardar(); revelar(i, true); cerrar();
      });
    });
    $('#quiz-skip').addEventListener('click', () => {
      estado.quiz = estado.quiz.map((v) => (v === null ? -1 : v));
      guardar(); pintar(); cerrar();
    });
    return { pintar };
  })();

  /* ---------- Parada 5: match ---------- */

  const match = (() => {
    const pares = $$('.par');
    function pintar() {
      pares.forEach((p, i) => {
        const unido = estado.match.includes(i), b = $('.moo', p);
        p.classList.toggle('unido', unido);
        $('.tapa', b).hidden = unido;
        $('.dice', b).hidden = !unido;
        b.setAttribute('aria-disabled', String(unido));
      });
      const pct = Math.round((estado.match.length / pares.length) * 100);
      $('#mm-fill').style.width = pct + '%';
      $('#mm-txt').textContent = pct === 100 ? 'Match: 100 %. Hecho.' : `Match: ${pct} %`;
      if (estado.match.length === pares.length) completar('p5');
    }
    pares.forEach((p, i) => $('.moo', p).addEventListener('click', () => {
      if (estado.match.includes(i)) return;
      estado.match.push(i);
      guardar(); pintar();
    }));
    return { pintar };
  })();

  /* ---------- Resumen ---------- */

  function textoResumen() {
    const z = estado.isla.zona;
    return [
      'Mood en Parque Caracolí',
      `Formato: ${FORMATOS[estado.isla.formato].nombre}`,
      `Ubicación: ${z ? ZONAS[z].nombre : 'por definir juntos'}`,
      estado.mood.servido ? `Mi mood: ${fraseMood()}` : null,
      'La isla necesita de 10 a 18 m², punto eléctrico e hidráulico y visibilidad desde una circulación principal.',
      'Contacto Mood: 301 787 2334, 310 371 3461, moodcuidartesabeincreible@gmail.com, Instagram @moodhelados',
    ].filter(Boolean).join('\n');
  }

  function pintarResumen() {
    const n = estado.done.length, z = estado.isla.zona, completo = n === PARADAS.length;
    $('#t-formato').textContent = FORMATOS[estado.isla.formato].nombre;
    $('#t-zona').textContent = z ? ZONAS[z].nombre : 'Por definir juntos';
    $('#t-mood').textContent = estado.mood.servido ? fraseMood() : 'Aún sin servir';
    $('#t-top').textContent = `${n} de 5 paradas`;
    $('#fin-t').textContent = completo ? 'Caracolí ya entró en el mood.' : 'Tu isla Mood para Caracolí';
    $('#fin-lead').textContent = completo
      ? 'Completaste las cinco paradas. Este es el resumen de la isla que armaste; el siguiente paso es recorrer juntos el centro comercial.'
      : 'El resumen se arma solo con lo que elijas en el recorrido. Completa las cinco paradas para llenar la barra de toppings.';
    const manual = $('#copia-manual');
    if (!manual.hidden) manual.value = textoResumen();
  }

  $('#copiar').addEventListener('click', async () => {
    const boton = $('#copiar'), texto = textoResumen();
    try {
      await navigator.clipboard.writeText(texto);
      boton.textContent = 'Resumen copiado';
      setTimeout(() => { boton.textContent = 'Copiar resumen'; }, 2400);
    } catch (e) {
      // Si el navegador no deja copiar, se muestra el texto para copiarlo a mano.
      const manual = $('#copia-manual');
      manual.hidden = false;
      manual.value = texto;
      manual.focus();
      manual.select();
    }
  });

  $('#reiniciar').addEventListener('click', () => {
    estado = estadoInicial();
    guardar();
    $('#copia-manual').hidden = true;
    pintarTodo();
    avisar('Recorrido reiniciado.');
    ir('p1');
  });

  /* ---------- Celebración: lluvia de toppings al completar la barra ---------- */

  function fiesta() {
    if (sinMovimiento.matches) return;
    const lienzo = document.createElement('canvas');
    lienzo.id = 'fiesta';
    lienzo.setAttribute('aria-hidden', 'true');
    document.body.appendChild(lienzo);
    const ctx = lienzo.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = (lienzo.width = innerWidth * dpr), H = (lienzo.height = innerHeight * dpr);
    const colores = ['#C89B5A', '#9DB05A', '#D8546A', '#4A4A8C', '#8A5A3C', '#F5F6EB'];
    const piezas = Array.from({ length: 150 }, (_, i) => ({
      x: Math.random() * W, y: -Math.random() * H * 0.9,
      vy: (2.2 + Math.random() * 3.6) * dpr, vx: (Math.random() - 0.5) * 1.6 * dpr,
      t: (6 + Math.random() * 8) * dpr, c: colores[i % colores.length],
      g: Math.random() * 6.28, vg: (Math.random() - 0.5) * 0.2, redondo: i % 3 !== 0,
    }));
    const t0 = performance.now();
    (function cuadro(t) {
      ctx.clearRect(0, 0, W, H);
      const vida = (t - t0) / 3600;
      ctx.globalAlpha = vida > 0.75 ? Math.max(0, (1 - vida) * 4) : 1;
      piezas.forEach((p) => {
        p.y += p.vy; p.x += p.vx; p.g += p.vg;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.g); ctx.fillStyle = p.c;
        if (p.redondo) { ctx.beginPath(); ctx.arc(0, 0, p.t / 2, 0, 6.29); ctx.fill(); }
        else ctx.fillRect(-p.t / 2, -p.t / 3, p.t, p.t / 1.6);
        ctx.restore();
      });
      if (vida < 1) requestAnimationFrame(cuadro);
      else lienzo.remove();
    })(t0);
  }

  /* ---------- Arranque ---------- */

  function pintarTodo() {
    dia.pintar();
    arma.pintar();
    visor.pintar();
    quiz.pintar();
    match.pintar();
    pintarProgreso();
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (b) ir(b.dataset.go);
  });

  pintarTodo();
})();
