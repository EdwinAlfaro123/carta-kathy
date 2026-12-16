# Carta para Katherine — diseño

## Intención
Página que Edwin enviará por enlace a Katherine ("hermanita" del Rical) para agradecerle 5 años de amistad. Le cuesta decírselo en persona; la página tiene que sentirse íntima, cuidada y emotiva, no un "web genérica".

## Objetivos
- Pensada para móvil (vertical, táctil). En escritorio se ve centrada como un móvil.
- Secuencia:
  1. Scroll: el sobre cae desde arriba, con ligero balanceo, hasta posarse en una mesa.
  2. Tocar el sello de cera con la **K**: el sello se rompe en dos mitades, la solapa se abre, la carta sube y se despliega.
  3. Scroll en la carta: el texto aparece poco a poco (palabra a palabra, ligado al scroll).
  4. Al terminar la primera hoja aparece una segunda hoja con la foto (`assets/la-mejor-foto.jpg`) y el texto "la mejor foto (para mi)".
- Música suave de piano generada en el navegador (Web Audio), original, sin archivos ni derechos. Arranca al tocar el sello (los navegadores bloquean audio antes de un toque). Botón para silenciar.
- Texto de la carta **exactamente** como lo escribió Edwin, sin corregir.

## No objetivos
- Sin backend, sin cuentas, sin responder desde la página.
- Sin más páginas ni secciones.

## Anti-objetivos (fallo aunque funcione)
- Animaciones a tirones en el móvil.
- Aspecto de plantilla genérica de IA.
- Que el texto o la foto no se puedan leer bien en un móvil pequeño.

## Restricciones
- Mobile-first, carga rápida desde un enlace.
- `prefers-reduced-motion`: sin caída ni despliegue animado; sobre y carta aparecen directos.
- Sin bordes de acento de color en un solo lado de cajas o tarjetas.

## Enfoques
1. **Expo (React Native web) + Reanimated**: cumple la regla general de Edwin, pero más pesado.
2. **HTML + GSAP ScrollTrigger**: ligero, pero no es React.
3. **React (Vite) + Motion (`motion/react`)** — **elegido por Edwin** ("usa React"). Ligero, `useScroll`/`useTransform` para animación ligada al scroll y springs para el sello y la solapa.

## Decisiones de cómo (llamadas de Claude, corregibles)
- Stack: Vite + React + TypeScript + `motion`. Sin Tailwind (CSS propio, pocas piezas).
- Sobre, sello, solapa y mesa dibujados con CSS/SVG (sin imágenes externas), papel con textura sutil.
- Fuentes: una manuscrita para la carta y una serif para el rótulo de la foto.
- Foto en la segunda hoja con aspecto de polaroid pegada; texto manuscrito debajo.
- Piano: progresión lenta de acordes en escala pentatónica, notas con ataque suave y reverberación, volumen bajo.
- Publicación: build estático publicado como artifact privado; Edwin decide cuándo compartir el enlace.

## Lo que queda al constructor
- Duraciones, curvas y distancias exactas de cada animación.
- Paleta concreta (cálida, papel y madera) y tipografías finales.
