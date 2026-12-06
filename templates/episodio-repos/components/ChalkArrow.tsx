// Flecha de tiza que se dibuja al mencionarse (línea roughjs + punta).
import React from "react";
import { interpolate } from "remotion";
import { EASE, STROKE_EASE, useSceneClock } from "../../../brands/pizarron/anim";
import { COLORS } from "../../../brands/pizarron/theme";
import { RC, useRoughPath } from "./roughPath";

export const ChalkArrow: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  t: number;
  dur?: number;
  color?: string;
  strokeWidth?: number;
}> = ({
  x1,
  y1,
  x2,
  y2,
  t,
  dur = 0.45,
  color = COLORS.chalk,
  strokeWidth = 3.5,
}) => {
  const tl = useSceneClock();
  const { d, total } = useRoughPath((rc: RC) =>
    rc.line(0, 0, x2 - x1, y2 - y1, {
      stroke: color,
      strokeWidth,
      roughness: 1.1,
      seed: 11,
    }) as unknown as SVGGElement
  );
  const p = interpolate(tl, [t, t + dur], [0, 1], {
    easing: STROKE_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const headP = interpolate(tl, [t + dur * 0.7, t + dur], [0, 1], {
    easing: EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const hx = x1 + dx * p;
  const hy = y1 + dy * p;
  const HEAD = 20;
  const BW = 9;
  const b1x = hx - ux * HEAD + nx * BW;
  const b1y = hy - uy * HEAD + ny * BW;
  const b2x = hx - ux * HEAD - nx * BW;
  const b2y = hy - uy * HEAD - ny * BW;

  const pad = 26;
  const minX = Math.min(x1, x2) - pad;
  const minY = Math.min(y1, y2) - pad;
  const w = Math.abs(x2 - x1) + 2 * pad;
  const h = Math.abs(y2 - y1) + 2 * pad;

  return (
    <svg
      style={{ position: "absolute", left: minX, top: minY, overflow: "visible" }}
      width={w}
      height={h}
      viewBox={`${minX} ${minY} ${w} ${h}`}
    >
      <path
        d={d}
        transform={`translate(${x1} ${y1})`}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={total}
        strokeDashoffset={total * (1 - p)}
        opacity={0.95}
      />
      {headP > 0 ? (
        <polygon
          points={`${hx},${hy} ${b1x},${b1y} ${b2x},${b2y}`}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
          opacity={headP}
        />
      ) : null}
    </svg>
  );
};
