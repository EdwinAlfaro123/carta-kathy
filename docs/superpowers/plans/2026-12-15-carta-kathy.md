# Carta para Katherine — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Página React mobile-first donde un sobre cae con el scroll hasta una mesa, se abre al tocar el sello "K", y la carta revela su texto con el scroll, seguida de una hoja con la foto.

**Architecture:** Una sola página con scroll del documento. Una máquina de estados (`falling → sealed → opening → reading`) en `App` decide qué secciones existen. La caída y la revelación de texto usan `useScroll`/`useTransform` de Motion; la apertura es una secuencia temporizada con springs. El piano se genera con Web Audio en un módulo aparte.

**Tech Stack:** Vite 6 + React 19 + TypeScript, `motion` (import `motion/react`), Vitest + @testing-library/react + jsdom. Consultar Context7 para `motion` (`useScroll`, `useTransform`, `useReducedMotion`, `animate`) antes de escribir código.

**Spec:** `docs/superpowers/specs/2026-12-15-carta-kathy-design.md`

## Global Constraints

- Mobile-first: diseñar a 375×812; debe funcionar a 320 px de ancho sin scroll horizontal. En escritorio, escena centrada con `max-width: 430px`.
- Texto de la carta **verbatim** (ver Task 2), sin corregir tildes ni abreviaturas.
- Rótulo de la foto exacto: `la mejor foto (para mi)`.
- Sello con la letra `K`.
- Foto: `assets/la-mejor-foto.jpg` (copiar a `public/la-mejor-foto.jpg`).
- Música: solo generada con Web Audio, sin archivos de audio. Arranca en el toque del sello. Botón de silencio siempre visible tras arrancar.
- `prefers-reduced-motion: reduce`: sin caída ni despliegue animado; el texto se muestra entero.
- Prohibido: bordes de acento de color en un solo lado de cajas/tarjetas (`border-left: 4px solid …` y similares).
- Animar solo `transform` y `opacity` (y `clip-path` si hace falta).
- `lang="es"` en `<html>`; título de pestaña: `Para Katherine`.

## Review Focus

1. Tocar el sello antes de que el sobre haya aterrizado → no pasa nada (sello desactivado). Test en Task 4.
2. Doble toque rápido al sello → la apertura ocurre una sola vez. Test en Task 4.
3. Navegador sin `AudioContext` o que lo rechaza → la carta se abre igual, sin error. Test en Task 3.
4. Volver a subir con scroll tras abrir → la carta no se cierra ni el sobre vuelve a caer (estado `reading` es terminal). Test en Task 4.
5. Pantalla de 320 px → texto y foto legibles, nada se corta. Verificación en Task 6.

---

### Task 1: Proyecto base

**Files:**
- Create: `package.json`, `index.html`, `vite.config.ts`, `tsconfig.json`, `src/main.tsx`, `src/App.tsx`, `src/styles.css`, `src/test/setup.ts`, `.gitignore`
- Create: `public/la-mejor-foto.jpg` (copia de `assets/la-mejor-foto.jpg`)

La carpeta ya tiene `assets/` y `docs/`: crear los archivos a mano (no `npm create vite`, que se queja de carpeta no vacía).

- [ ] **Step 1:** `git init`, `.gitignore` con `node_modules`, `dist`.
- [ ] **Step 2:** `npm i react react-dom motion` y `npm i -D vite @vitejs/plugin-react typescript @types/react @types/react-dom vitest jsdom @testing-library/react @testing-library/jest-dom`.
- [ ] **Step 3:** Scripts: `dev: vite`, `build: tsc -b && vite build`, `test: vitest run`. `vite.config.ts` con `base: './'` (para publicar como estático) y `test: { environment: 'jsdom', setupFiles: './src/test/setup.ts' }`.
- [ ] **Step 4:** `index.html` con `lang="es"`, `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`, título `Para Katherine`. `App` muestra un placeholder.
- [ ] **Step 5:** Verificar: `npm run build` termina sin errores; `npm test` corre (0 tests OK).
- [ ] **Step 6:** Commit `chore: proyecto base vite react`.

### Task 2: Texto de la carta y revelación por palabras

**Files:**
- Create: `src/letter/letterText.ts`, `src/letter/reveal.ts`, `src/letter/reveal.test.ts`

**Interfaces:**
- Produces: `LETTER_PARAGRAPHS: readonly string[]` (2 párrafos), `splitWords(p: string): string[]`, `visibleWordCount(progress: number, total: number): number`

Texto exacto (dos párrafos):

```
Hola Katherine, solo te escribo para decirte que te quiero mucho hermanita y gracias por darme tu apoyo, has sido la persona más importante en mi etapa en el rical tu apoyo emocional es lo que más aprecio de ti pq siempre que estoy mal encuentras la forma de hacerme sentir mejor diciéndome las cosas como son, se qué he cometido errores por eso decidí alejarme un poco durante un tiempo por miedo a repetirlos, se qué este tipo de mensajes no son comunes en mi debido a mi orgullo y el miedo que tengo que los demás me vean vulnerable o sensible también quiero decirte que gracias por estos 5 años de amistad han sido muy bonitos y espero siga siendo así manteniéndonos en contacto aunque no hablemos tan seguido y espero verte en la U ya que he escuchado que es raro encontrarse con las personas pero yo tengo fe que no sea del todo cierto y eso este mensaje quería decírtelo en persona pero no tengo la suficiente "fuerza" para decírtelo y no romper a llorar pero espero este mensaje este a la "altura" y puedas comprender lo mucho que significaste, significas y significaría para mi
```

```
Se qué tal vez el término hermanos lo usamos de apodo pero créeme es algo que siempre quise tener una hermanita o hermanito en este caso me tocó una hermanita enojona pero que quiero mucho y gracias por hacerme el hermanito más feliz y orgulloso del mundo
```

- [ ] **Step 1: Tests** en `reveal.test.ts`:
  - `LETTER_PARAGRAPHS.length === 2`; `LETTER_PARAGRAPHS[0].startsWith('Hola Katherine, solo te escribo')`; `LETTER_PARAGRAPHS[1].endsWith('orgulloso del mundo')`; `LETTER_PARAGRAPHS[0]` contiene `'"fuerza"'` y `' pq '`.
  - `visibleWordCount(0, 100) === 0`, `visibleWordCount(1, 100) === 100`, `visibleWordCount(0.5, 100) === 50`, `visibleWordCount(-0.2, 100) === 0`, `visibleWordCount(1.3, 100) === 100`.
  - `splitWords('a  b c').length === 3`.
- [ ] **Step 2:** `npm test` → FAIL (módulos no existen).
- [ ] **Step 3:** Implementar. `visibleWordCount` = `Math.round(clamp(progress,0,1) * total)`.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `feat: texto de la carta y revelado`.

### Task 3: Piano generado

**Files:**
- Create: `src/audio/piano.ts`, `src/audio/piano.test.ts`

**Interfaces:**
- Produces: `buildProgression(): { time: number; freq: number; dur: number }[]` (un ciclo de ~32 s, se repite en bucle) y `createPiano(): { start(): void; setMuted(m: boolean): void }`. `createPiano` nunca lanza: si no hay `AudioContext` devuelve un objeto con métodos vacíos.

Música: acordes lentos en Do mayor pentatónica (Do–Re–Mi–Sol–La), progresión I–vi–IV–V (C, Am, F, G), un acorde cada 4 s con arpegio suave en registro medio (C4–A5). Cada nota: osciladores `sine` + `triangle` bajo, envolvente ataque 0.02 s, decaimiento exponencial ~2.5 s. Master gain 0.12 con fade-in de 2 s. Reverb con `ConvolverNode` y respuesta de ruido generada (2.5 s, decaimiento exponencial). Mute: rampa de gain a 0 en 0.3 s.

- [ ] **Step 1: Tests:**
  - todas las `freq` de `buildProgression()` están entre 261 y 881 Hz; `time` es no decreciente; el último `time` < 32.
  - con `globalThis.AudioContext = undefined` (y `webkitAudioContext` undefined), `createPiano()` no lanza y `start()`/`setMuted(true)` no lanzan.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar. Programar el bucle con un planificador que mire 1 s adelante (`setInterval` 250 ms) sobre `ctx.currentTime`.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `feat: piano generado con web audio`.

### Task 4: Escena del sobre, estado y apertura

**Files:**
- Create: `src/scene/useStage.ts`, `src/scene/useStage.test.ts`, `src/scene/Envelope.tsx`, `src/scene/WaxSeal.tsx`, `src/scene/Table.tsx`, `src/scene/scene.css`, `src/scene/Envelope.test.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `createPiano()` (Task 3).
- Produces: `type Stage = 'falling' | 'sealed' | 'opening' | 'reading'`; `useStage(): { stage: Stage; land(): void; open(): void; finishOpening(): void }`. Transiciones válidas solo hacia delante: `falling→sealed` (land), `sealed→opening` (open), `opening→reading` (finishOpening). Cualquier otra llamada no hace nada.
- `<WaxSeal disabled: boolean onBreak: () => void />` (botón accesible `aria-label="Romper el sello"`).

Escena: sección de `250svh` con contenedor `position: sticky; top: 0; height: 100svh`. Mesa de madera (gradientes CSS) en el tercio inferior. Con `useScroll({ target })`: sobre `y` de `-110svh` a `0`, `rotate` oscila `-8° → 5° → -2° → 0°`, sombra en la mesa crece y se oscurece al acercarse. Al llegar progress ≥ 0.98 → `land()`. Pista "desliza" visible solo en `falling`.

Sobre: CSS/SVG, papel crema; solapa triangular como elemento aparte con `transform-origin: top`; sello de cera rojo burdeos con `K` en serif.

Apertura al `onBreak` (con `open()` y `piano.start()` en el mismo toque):
1. Sello se parte en dos mitades (dos `clip-path` del mismo círculo) que caen y rotan, 0.5 s.
2. Solapa `rotateX(0 → 180deg)` con spring, 0.6 s, `perspective` en el sobre.
3. Carta sube fuera del sobre, 0.7 s.
4. Carta se despliega (dos pliegues con `rotateX` desde doblada) y crece a pantalla, 0.8 s → `finishOpening()`.
Con reduced motion: saltar directo a `finishOpening()`.

Antes de `reading`, el documento termina en la escena (la carta no está montada). En `reading`, montar la carta debajo y hacer scroll suave hasta ella.

- [ ] **Step 1: Tests `useStage.test.ts`:** `open()` en `falling` deja `falling`; `land(); open(); open();` deja `opening` (una sola transición); tras `finishOpening()` → `reading`; `land()` en `reading` deja `reading`.
- [ ] **Step 2: Test `Envelope.test.tsx`:** `WaxSeal` con `disabled` → click no llama `onBreak`; sin `disabled` → dos clicks llaman `onBreak` una vez (el padre lo desactiva tras el primero; probar con un wrapper que pase `disabled` tras el primer llamado).
- [ ] **Step 3:** `npm test` → FAIL.
- [ ] **Step 4:** Implementar `useStage` (useReducer), `WaxSeal`, `Envelope`, `Table`, y cablear en `App`.
- [ ] **Step 5:** `npm test` → PASS.
- [ ] **Step 6:** Ver en el panel del navegador a 375×812 (`npm run dev`): caída con scroll, sello inactivo hasta aterrizar, apertura completa, música suena.
- [ ] **Step 7:** Commit `feat: sobre que cae y se abre`.

### Task 5: Carta, foto y botón de silencio

**Files:**
- Create: `src/letter/Letter.tsx`, `src/letter/PhotoPage.tsx`, `src/letter/letter.css`, `src/audio/MuteButton.tsx`, `src/letter/Letter.test.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `LETTER_PARAGRAPHS`, `splitWords`, `visibleWordCount` (Task 2); `createPiano().setMuted` (Task 3); `stage === 'reading'` (Task 4).
- Produces: `<Letter />`, `<PhotoPage />`, `<MuteButton muted onToggle />`.

Hoja 1: papel crema con textura sutil, fuente manuscrita (Google Fonts, p. ej. `Caveat` o similar; cargar con `display=swap`), 20–22 px. Sección alta (~`400svh`) con hoja `sticky`; `useScroll` sobre la sección → cada palabra pasa de `opacity 0.08` a `1` y `y 4px→0` cuando su índice < `visibleWordCount(progress, total)`. Todo el texto está en el DOM desde el principio (accesible y legible por lectores). Si el texto no cabe en una pantalla, la hoja se desplaza suavemente hacia arriba con el progreso.
Reduced motion: todo visible, sin sticky.

Hoja 2: aparece al terminar la hoja 1 (fade + leve subida al entrar en viewport). Foto `la-mejor-foto.jpg` estilo polaroid ligeramente girada (−2°), con `alt="La mejor foto"`, `loading="lazy"`, `width`/`height` fijados para evitar CLS. Debajo, en manuscrita: `la mejor foto (para mi)`.

MuteButton: fijo arriba a la derecha, 44×44 px, icono altavoz, `aria-label` `Silenciar música` / `Activar música`. Visible desde que arranca la música.

- [ ] **Step 1: Tests `Letter.test.tsx`:** render de `<Letter />` contiene el texto `Hola` y `orgulloso`; número de palabras renderizadas = suma de `splitWords` de ambos párrafos; `<PhotoPage />` tiene un `img` con `alt="La mejor foto"` y el texto exacto `la mejor foto (para mi)`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar y cablear en `App`.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Ver en el panel a 375×812: texto aparece con el scroll, luego la foto; silenciar y reactivar funciona.
- [ ] **Step 6:** Commit `feat: carta con revelado y hoja de foto`.

### Task 6: Pulido de diseño, rendimiento y publicación

Orden de skills según CLAUDE.md: `taste-skill` (referencias), `emil-design-eng` + `animate` + `choreograph` + `review-animations` (movimiento), `hallmark audit`, `impeccable` (detalles), `performance` + `core-web-vitals` + `animation-performance`.

- [ ] **Step 1:** Revisar movimiento con las skills de animación; corregir tirones (solo `transform`/`opacity`).
- [ ] **Step 2:** `hallmark audit src` y `impeccable`: corregir lo genérico y detalles, sin rediseñar.
- [ ] **Step 3:** Verificar a 320×640, 375×812 y escritorio: sin scroll horizontal, texto y foto legibles; reduced motion (emulado) muestra todo sin animar.
- [ ] **Step 4:** `npm run build`; servir `dist` y medir carga (LCP, CLS ≈ 0).
- [ ] **Step 5:** `npm test` → PASS. Commit `chore: pulido y rendimiento`.
- [ ] **Step 6:** Publicar `dist/` como artifact privado con `publish_files` (título `Para Katherine`) y dar el enlace a Edwin.
