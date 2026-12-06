// Marcador de progreso del episodio: 10 ticks de tiza en el borde derecho.
import React from "react";
import { interpolate } from "remotion";
import { EASE, useSceneClock } from "../../../brands/pizarron/anim";
import { COLORS } from "../../../brands/pizarron/theme";

export const ProgressMarker: React.FC<{
  position: number; // 0..10
  x?: number;
  y?: number;
  t: number;
}> = ({ position, x = 1796, y = 232, t }) => {
  const tl = useSceneClock();
  const ticks = Array.from({ length: 10 }, (_, i) => i);
  return (
    <svg
      style={{ position: "absolute", left: x, top: y }}
      width={28}
      height={500}
    >
      {ticks.map((i) => {
        const done = i < position;
        const current = i === position;
        const stagger = t + 0.1 + i * 0.06;
        const op = interpolate(tl, [stagger, stagger + 0.3], [0, 1], {
          easing: EASE,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const color = current
          ? COLORS.yellow
          : done
          ? COLORS.green
          : "rgba(244,241,232,0.4)";
        const len = current ? 26 : 18;
        const yy = i * 50;
        return (
          <line
            key={i}
            x1={0}
            y1={yy}
            x2={len}
            y2={yy + 2}
            stroke={color}
            strokeWidth={current ? 4.5 : 3}
            strokeLinecap="round"
            opacity={op}
          />
        );
      })}
    </svg>
  );
};
