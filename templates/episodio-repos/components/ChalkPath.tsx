// Trazo de tiza genérico: dibuja cualquier forma roughjs con stroke-dashoffset.
// Un SOLO subpath por dibujo (los subpaths múltiples reinician el patrón de
// dash y hacen que la forma aparezca completa de golpe).
import React from "react";
import { interpolate } from "remotion";
import { EXIT_SEC, STROKE_EASE, STROKE_SEC, useSceneClock } from "../../../brands/pizarron/anim";
import { COLORS } from "../../../brands/pizarron/theme";
import { RC, RoughDraw, useRoughPath } from "./roughPath";

export const ChalkPath: React.FC<{
  draw: (rc: RC) => SVGGElement;
  x: number;
  y: number;
  w: number;
  h: number;
  t: number;
  dur?: number; // default STROKE_SEC
  color?: string;
  strokeWidth?: number;
  opacity?: number;
  exitSec?: number; // C-02: la salida también desvanece el TRAZO
}> = ({
  draw,
  x,
  y,
  w,
  h,
  t,
  dur = STROKE_SEC,
  color = COLORS.chalk,
  strokeWidth = 3.5,
  opacity = 0.95,
  exitSec,
}) => {
  const tl = useSceneClock();
  const { d, total } = useRoughPath(draw);
  const off = interpolate(tl, [t, t + dur], [total, 0], {
    easing: STROKE_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <svg
      style={{ position: "absolute", left: x, top: y, overflow: "visible" }}
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
    >
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={total}
        strokeDashoffset={off}
        opacity={opacity * (exitSec === undefined ? 1 : interpolate(tl, [exitSec, exitSec + EXIT_SEC], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))}
      />
    </svg>
  );
};
