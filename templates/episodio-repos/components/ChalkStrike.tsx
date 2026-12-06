// Tachón individual: una línea de tiza que se dibuja de izquierda a derecha
// en STRIKE_SEC (en el v1 los cinco tachones se estampaban en un solo frame).
import React from "react";
import { interpolate } from "remotion";
import { STROKE_EASE, STRIKE_SEC, useSceneClock } from "../../../brands/pizarron/anim";
import { COLORS } from "../../../brands/pizarron/theme";
import { RC, useRoughPath } from "./roughPath";

export const ChalkStrike: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  t: number;
  color?: string;
  strokeWidth?: number;
}> = ({
  x1,
  y1,
  x2,
  y2,
  t,
  color = COLORS.red,
  strokeWidth = 4.5,
}) => {
  const tl = useSceneClock();
  const { d, total } = useRoughPath((rc: RC) =>
    rc.line(0, 0, x2 - x1, y2 - y1, {
      stroke: color,
      strokeWidth,
      roughness: 0.9,
      seed: 91,
    }) as unknown as SVGGElement
  );
  const off = interpolate(tl, [t, t + STRIKE_SEC], [total, 0], {
    easing: STROKE_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pad = 8;
  return (
    <svg
      style={{
        position: "absolute",
        left: Math.min(x1, x2) - pad,
        top: Math.min(y1, y2) - pad,
        overflow: "visible",
      }}
      width={Math.abs(x2 - x1) + 2 * pad}
      height={Math.abs(y2 - y1) + 2 * pad}
      viewBox={`${Math.min(x1, x2) - pad} ${Math.min(y1, y2) - pad} ${
        Math.abs(x2 - x1) + 2 * pad
      } ${Math.abs(y2 - y1) + 2 * pad}`}
    >
      <path
        d={d}
        transform={`translate(${x1} ${y1})`}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={total}
        strokeDashoffset={off}
        opacity={0.95}
      />
    </svg>
  );
};
