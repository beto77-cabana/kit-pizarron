// Elipse de tiza dibujada progresivamente.
// roughjs rc.ellipse() devuelve 2 subpaths (el patrón de dash se reinicia en
// cada uno y la elipse aparecería completa de golpe — defecto del piloto v1).
// Solución: generar la elipse como UN solo path continuo (dos arcos SVG) y
// pasarlo por rc.path() para conservar la vibración de la tiza.
import React from "react";
import { STROKE_SEC } from "../../../brands/pizarron/anim";
import { COLORS } from "../../../brands/pizarron/theme";
import { ChalkPath } from "./ChalkPath";

export const ChalkEllipse: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  t: number;
  color?: string;
  strokeWidth?: number;
  dur?: number;
}> = ({
  x,
  y,
  w,
  h,
  t,
  color = COLORS.chalk,
  strokeWidth = 4,
  dur = STROKE_SEC,
}) => {
  const rx = w / 2;
  const ry = h / 2;
  // un solo subpath: M izquierda → arco inferior → derecha → arco superior → cierre
  const d = `M 4 ${h / 2} A ${rx - 4} ${ry - 3} 0 1 0 ${w - 4} ${h / 2} A ${
    rx - 4
  } ${ry - 3} 0 1 0 4 ${h / 2}`;
  return (
    <ChalkPath
      draw={(rc) => rc.path(d, {
        stroke: color,
        strokeWidth,
        roughness: 0.9,
        seed: 101,
      }) as unknown as SVGGElement}
      x={x}
      y={y}
      w={w}
      h={h}
      t={t}
      dur={dur}
      color={color}
      strokeWidth={strokeWidth}
    />
  );
};

// Círculo de tiza (elipse con radios iguales) — énfasis sobre un dato.
export const ChalkCircle: React.FC<{
  cx: number;
  cy: number;
  r: number;
  t: number;
  color?: string;
  strokeWidth?: number;
}> = ({ cx, cy, r, t, color = COLORS.yellow, strokeWidth = 4 }) => (
  <ChalkEllipse
    x={cx - r}
    y={cy - r}
    w={r * 2}
    h={r * 2}
    t={t}
    color={color}
    strokeWidth={strokeWidth}
    dur={0.45}
  />
);
