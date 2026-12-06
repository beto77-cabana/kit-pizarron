// Texto de tiza: escrito letra a letra (CPS del sistema) o con fade suave.
// Nada se renderiza antes del trigger (ni en gris tenue).
import React from "react";
import { interpolate, spring } from "remotion";
import {
  CPS_LISTA,
  FADE_EASE,
  outFade,
  useSceneClock,
} from "../../../brands/pizarron/anim";
import { COLORS } from "../../../brands/pizarron/theme";
import { TYPE } from "../../../brands/pizarron/type";
import { measureInk } from "../layout/centerInk";

export const ChalkText: React.FC<{
  text: string;
  x: number;
  y: number;
  t: number;
  fontSize: number;
  color?: string;
  kind?: "titulo" | "lista" | "codigo";
  family?: string;
  weight?: number;
  maxWidth?: number;
  align?: "left" | "center" | "right";
  mode?: "type" | "fade";
  cps?: number;
  exitSec?: number;
  pop?: boolean; // C-16: entrada con pop corto (spring, solo entradas)
  lineHeight?: number;
  baselineY?: number; // v5: línea base EXACTA (centrado por tinta en cajas)
}> = ({
  text,
  x,
  y,
  t,
  fontSize,
  color = COLORS.chalk,
  kind = "lista",
  family,
  weight,
  maxWidth,
  align = "left",
  mode = "type",
  cps = CPS_LISTA,
  exitSec,
  lineHeight,
  baselineY,
  pop,
}) => {
  const tl = useSceneClock();
  const fam = family ?? TYPE[kind].fontFamily;
  const wgt = weight ?? TYPE[kind].fontWeight;
  const n = text.length;
  const typeSec = n / cps;

  let visible = text;
  if (mode === "type") {
    const chars = Math.floor(
      interpolate(tl, [t, t + typeSec], [0, n], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    );
    visible = text.slice(0, chars);
  }

  // entrada: ningún texto monta a opacidad 1 en su primer frame.
  // Los fades usan FADE_EASE: crecen gradualmente en cada frame.
  const fadeIn =
    mode === "fade"
      ? interpolate(tl, [t, t + 0.35], [0, 1], {
          easing: FADE_EASE,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : interpolate(tl, [t, t + 0.12], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  const fadeOut = outFade(tl, exitSec);
  // v5 (defecto A): si hay baselineY, la línea base cae EXACTO ahí.
  // Métrica de FUENTE (no de tinta) memoizada; se mide una vez por elemento
  // con la cadena COMPLETA, nunca por frame ni con el tecleo parcial.
  const mInk = measureInk(text, fam, fontSize, wgt);
  const lineH = baselineY === undefined ? null : (lineHeight ?? fontSize * 1.25);
  const baseTop =
    baselineY === undefined
      ? null
      : baselineY -
        ((lineH! - (mInk.fontAscent + mInk.fontDescent)) / 2 + mInk.fontAscent);
  const drift = mode === "fade" ? (1 - fadeIn) * 12 : 0;
  const popScale = pop
    ? spring({ frame: (tl - t) * 30, fps: 30, config: { damping: 200, stiffness: 260 } })
    : 1;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: maxWidth,
        textAlign: align,
        fontFamily: fam,
        fontWeight: wgt,
        fontSize,
        color,
        lineHeight: `${lineHeight ?? fontSize * 1.25}px`,
        ...(baseTop !== null ? { top: baseTop } : {}),
        whiteSpace: "pre-wrap",
        opacity: Math.min(fadeIn, fadeOut),
        transformOrigin: "center bottom",
        transform: `translateY(${drift}px) scale(${popScale})`,
      }}
    >
      {visible}
    </div>
  );
};
