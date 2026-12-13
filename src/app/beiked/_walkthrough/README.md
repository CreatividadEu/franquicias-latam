# `_walkthrough` — motor del recorrido 3D de Beiked

JS plano (three.js `0.187.0`, versión fija) copiado **tal cual** del spec de construcción
`Beiked-recorrido-3D-spec-v3.md` (Apéndice A). No se edita a mano: si cambia el local,
se cambia en el spec y se vuelve a copiar, y se re-renderizan los panoramas (Apéndice D),
porque el 3D en tiempo real y las fotos tienen que coincidir o el fundido salta.

| Archivo | Qué hace |
| --- | --- |
| `plan.js` | Medidas, paradas, rutas, hotspots, tour y metadatos de las fotos (fuente única). |
| `device.js` | Elige el camino: `lite` (teléfonos), `hybrid` (escritorio), `realtime` (sin fotos). Sin imports. |
| `lite.js` | Visor de teléfonos: solo panoramas Cycles + puntos y hotspots. No construye la escena 3D. |
| `engine.js` | Escritorio: 3D en tiempo real para moverse, fundido a la foto en cada parada, planta 3D orbitable. |
| `pano.js` | Capa de fotos: carga del atlas (LRU), shader del cubo, foto de la planta, acabado de cámara. |
| `scene.js`, `textures.js`, `geom.js`, `data/*.json` | La escena (solo escritorio): geometría, texturas procedurales, letrero de neón y logo trazados de fotos. |
| `types.ts` | Tipos para importarlo desde TS. |

`Walkthrough.tsx` importa `device.js` y después **solo** `lite.js` o `engine.js` con `import()`
dinámico: los teléfonos nunca descargan la escena (~150 KB gzip contra ~312 KB).

## Assets (`public/beiked/walkthrough/`)

- `<parada>-hi.v3.webp` atlas 3×2 de cubo, caras de 1536 px (escritorio) · `-lo` caras de 1024 px (teléfonos).
  Paradas: `fachada`, `acceso`, `barra`, `comedor` (etiqueta "Barra lateral"), `tras-barra`.
- `plan-hi.v3.webp` / `plan-lo.v3.webp`: foto de la planta 3D para teléfonos.
- `poster-fachada.v3.jpg`: fondo mientras carga y respaldo sin WebGL2.
- `lexend-deca.v3.woff2`: el motor dibuja textos de la escena con la familia "Lexend Deca".

Cache: `next.config.ts` los sirve como `immutable`. **Al re-renderizar, subir la versión
del nombre** (`v3` → `v4`) aquí y en `VERSION` de `Walkthrough.tsx`.
