// Sistema de animación del canal — constantes ÚNICAS.
// Todo componente toma sus tiempos de aquí; prohibido pasar duraciones ad hoc.
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

// ---- Tipos de letra en movimiento ----
export const CPS_TITULO = 18; // rótulos, títulos, bandas
export const CPS_LISTA = 18; // ítems de lista, bullets, recap
export const CPS_CODIGO = 22; // terminal / comandos

// ---- Duraciones ----
export const STROKE_SEC = 0.55; // dibujo de cualquier trazo: caja, elipse, flecha, subrayado, marco
export const STRIKE_SEC = 0.25; // tachón individual
export const CARD_IN_SEC = 0.5; // entrada de tarjetas
export const EXIT_SEC = 0.3; // salida por fade o borrado
export const ZONE_GAP_SEC = 2 / 30; // gap entre salida y entrada en la misma zona

// ---- Curvas ----
// Regla general del canal (deceleración suave: asentamientos, fades, zooms).
export const EASE = Easing.bezier(0.16, 1, 0.3, 1);
// Curva de TRAZO: el informe externo detectó que con EASE (arranque vertical)
// los trazos "se estampaban" en 2-3 frames. Un trazo de tiza arranca desde
// reposo y acelera: easeInOut hace visible el dibujo en TODOS los frames.
export const STROKE_EASE = Easing.bezier(0.65, 0, 0.35, 1);
// Entradas de imagen: arranca en movimiento pero sin salto vertical.
export const CARD_EASE = Easing.out(Easing.cubic);
// Fades y opacidades de entrada: EASE arranca vertical (53 % en un frame =
// estampido para el detector); out(quad) crece gradualmente en cada frame.
export const FADE_EASE = Easing.out(Easing.quad);

// Reloj local de la escena en SEGUNDOS (frame/fps)
export const useSceneClock = (): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

// Progreso 0->1 con curva dada, SIEMPRE clampeado.
export const prog = (
  tLocal: number,
  startSec: number,
  durSec: number,
  easing: (t: number) => number = EASE
): number =>
  interpolate(tLocal, [startSec, startSec + durSec], [0, 1], {
    easing,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

// Lineal clampeado (conteo de caracteres: sin easing)
export const lin = (
  tLocal: number,
  startSec: number,
  durSec: number
): number =>
  interpolate(tLocal, [startSec, startSec + durSec], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

// Salida: 1 -> 0 durante EXIT_SEC desde exitSec (1 si no hay salida)
export const outFade = (tLocal: number, exitSec?: number): number =>
  exitSec === undefined
    ? 1
    : interpolate(tLocal, [exitSec, exitSec + EXIT_SEC], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
