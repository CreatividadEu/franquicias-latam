# `/beiked` — landing de la franquicia Beiked (con prelanzamiento)

Landing de marca para la franquicia **Beiked** (galletas rellenas, Bogotá), presentada y
verificada por **Franquicias LATAM**. Sigue el patrón de `/saju`: ruta propia, estilos
aislados, contenido en un solo archivo y leads al endpoint que ya existe.

## Interruptor de lanzamiento

`data.ts` → `BEIKED.launch`:

| Campo | Hoy | Qué hace |
| --- | --- | --- |
| `mode` | `"live"` | `"prelaunch"` muestra la compuerta con la lista de espera sobre la landing desenfocada. `"live"` muestra la landing completa con el formulario de aplicación, sin quiz. |
| `dropAt` | `2026-12-13T17:30:00-05:00` | Fecha del conteo regresivo (hora de Bogotá). |
| `dropLabel` | `13.12.26` | Texto de la fecha en la compuerta y en el mensaje de éxito. |
| `previewKey` | `horno` | `/beiked?preview=horno` abre la landing completa durante el prelanzamiento, para aprobaciones. Se puede reemplazar con la variable `BEIKED_PREVIEW_KEY`. |

Para lanzar: cambiar `mode` a `"live"`, commit y merge a `main`. Nada más.

La clave de vista previa viaja en el bundle y en este repo: sirve para no mostrar la
landing por accidente, no para guardar un secreto. Las cifras que no deban ser públicas
antes del drop no deben estar en `data.ts`.

## Cómo funciona la compuerta

- `page.tsx` renderiza `<Landing gated />` dentro de `.bk-stage` (`position: fixed`, `inert`,
  `aria-hidden`) y encima `<PrelaunchGate />`. Todo lo de atrás queda fuera del foco del
  teclado y de los lectores de pantalla.
- El desenfoque es `backdrop-filter` sobre `.bk-gate`, con un velo neutro casi negro
  (`--smoke`) y el fondo desaturado, para que no se lea rosado. Sin soporte, el velo
  queda opaco: la landing nunca se lee detrás.
- Los velos sobre fotos (hero) usan el mismo `--smoke`, nunca Rubine ni rosados.
- Los videos son fachadas que solo cargan TikTok al hacer clic, así que detrás de la
  compuerta no se carga nada de terceros.
- El widget de WhatsApp del layout raíz se oculta mientras la compuerta está activa.

## Marca

- **Fuente:** Lexend Deca variable, servida desde `fonts/` con `next/font/local`.
- **Paleta:** Rubine `#DF0351`, rosa `#FF88BC` / `#FFCAF1`, amarillo `#FFF872`, tinta `#2B0A18`.
- **Recurso:** tarjeta tipo sticker (borde de 3px y sombra dura desplazada) y los stickers
  e ilustraciones del brandbook en `public/beiked/`.
- Todo el CSS vive en `beiked.css` bajo **`.bk-root`**. El sello de verificación usa el
  azul de la plataforma (`--fl-*`), igual que en `/saju`.

## Leads

Los dos formularios publican en `POST /api/leads/form` (ver `_components/submitLead.ts`):

```
franchiseSlug / listingSlug: "beiked"
campaign: "beiked-franquicias", source: "beiked"
```

| Formulario | `landingSource` | `sourceType` | Campos |
| --- | --- | --- | --- |
| Lista de espera (`PrelaunchForm`) | `beiked-prelaunch` | `franchise_prelaunch` | nombre, correo, teléfono |
| Aplicación (`ApplyForm`, modo live) | `beiked-landing` | por defecto | + ciudad, capital, referido, experiencia |

En `/admin/leads` la lista de espera aparece con la etiqueta **Prelanzamiento**.

### Consentimiento

Ambos formularios exigen dos casillas antes de enviar: Términos y Política de Privacidad
(`/terminos`, `/privacidad`) y la autorización de tratamiento de datos (Ley 1581 de 2012)
a favor de Franquicias LATAM y Beiked. `FormLead` no tiene columna de consentimiento, así
que la constancia (versión `consentVersion` y fecha ISO) se guarda en `message`. Si se
cambia el texto legal, subir `consentVersion` en `data.ts`.

## Contenido

Todo el texto y las cifras salen de `data.ts`. Fuentes: Dossier de Franquicia Beiked
(modelo de viabilidad v2.0, octubre de 2026) y el listado de puntos confirmado por la
marca en noviembre de 2026. Quedaron fuera a propósito: la estructura de costos por
galleta, el margen de la planta y la duración del contrato.

## Archivos

```
page.tsx            compuerta o landing según launch.mode / ?preview
layout.tsx          fuente, metadata, wrapper .bk-root
data.ts             contenido, cifras, fechas, opciones de formulario
beiked.css          estilos (namespace .bk-)
_components/
  Landing.tsx       la landing completa (server)
  Walkthrough.tsx   recorrido 3D (cliente; motor en ../_walkthrough)
  PrelaunchGate.tsx compuerta de prelanzamiento (server)
  PrelaunchForm.tsx lista de espera
  ApplyForm.tsx     aplicación a la franquicia (modo live)
  submitLead.ts     validación, constancia de consentimiento, POST
  Countdown.tsx     conteo regresivo
  InstagramEmbeds.tsx  posts de Instagram embebidos (collabs y top 5), carga diferida
  MarketsMap.tsx    mapa de mercados prioritarios (datos en mapPaths.ts)
  BeikedNav.tsx · Faqs.tsx · Reveal.tsx · CtaLink.tsx · VerifiedBadge.tsx · track.ts
```

## Recorrido 3D (`#recorrido`)

Sección después de **Formato**: recorrido navegable del local de 40 m² tal como quedó
construido. Cada parada es un panorama fotorrealista renderizado en Blender (Cycles); en
escritorio los desplazamientos son 3D en tiempo real y en teléfonos solo se cargan las
fotos (~1 MB por parada). Textos en `data.ts → walkthrough`; motor en `_walkthrough/`
(ver su README); assets en `public/beiked/walkthrough/`. Eventos de analítica:
`walkthrough_view`, `walkthrough_node`, `walkthrough_hotspot`, `walkthrough_plan_open`,
`walkthrough_tour_start`. Con la compuerta de prelanzamiento activa solo se muestra el
póster (no se carga el motor detrás del desenfoque).

## Copia de revisión (sin listar)

`/beiked/v-z9soo41zmoad` muestra la landing completa, sin compuerta, para aprobaciones
antes del drop. No está enlazada, no está en el sitemap y lleva `noindex, nofollow`.
Borrar la carpeta `src/app/beiked/v-z9soo41zmoad` cuando `/beiked` esté en `live`.

## Sin quiz de entrada

El quiz de entrada con verificación SMS se quitó el 13.12.26: con `launch.mode = "live"`,
`/beiked` muestra la landing abierta directamente. El componente `QuizGate.tsx` se borró
(queda en el historial de git). El endpoint `POST /api/leads/beiked-quiz`, la librería
`src/lib/beiked-quiz.ts` y el admin **Quiz Beiked** (`/admin/quiz-beiked`) se dejaron para
conservar los leads que ya entraron por el quiz; ya nada en la landing los llama.
