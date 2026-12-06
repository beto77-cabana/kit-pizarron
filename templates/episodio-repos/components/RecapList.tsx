// Recapitulación: 10 herramientas con check verde (spring) + nombre tecleado
// (CPS_LISTA), en 2 filas. Sin estado "pre-revelado" en gris tenue: nada se
// renderiza antes del beat de cada chip (defecto del cierre v1).
import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CPS_LISTA, EXIT_SEC, useSceneClock } from "../../../brands/pizarron/anim";
import { COLORS } from "../../../brands/pizarron/theme";
import { TYPE } from "../../../brands/pizarron/type";

export const RecapList: React.FC<{
  x: number;
  y: number;
  w: number;
  t: number;
  items: string[];
  stagger?: number; // separación entre chips (s)
  exitSec?: number;
}> = ({ x, y, w, t, items, stagger = 0.35, exitSec }) => {
  const tl = useSceneClock();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const out =
    exitSec === undefined
      ? 1
      : Math.max(0, 1 - (tl - exitSec) / EXIT_SEC);
  if (out <= 0) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        display: "flex",
        flexDirection: "column",
        gap: 18,
        opacity: out,
      }}
    >
      {[0, 1].map((row) => (
        <div
          key={row}
          style={{ display: "flex", justifyContent: "center", gap: 26 }}
        >
          {items.slice(row * 5, row * 5 + 5).map((name, i) => {
            const k = row * 5 + i;
            const chipT = t + k * stagger;
            // check: spring desde el beat del chip
            const sp = spring({
              frame: frame - Math.round(chipT * fps),
              fps,
              config: { damping: 200, stiffness: 220, mass: 1 },
            });
            // nombre: tecleado a CPS_LISTA desde el mismo beat
            const nameChars =
              tl < chipT
                ? 0
                : Math.floor(
                    Math.min(1, (tl - chipT) / (name.length / CPS_LISTA)) *
                      name.length
                  );
            if (tl < chipT) return <div key={name} style={{ width: 0 }} />;
            return (
              <div
                key={name}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 10,
                  padding: "0 8px",
                  whiteSpace: "nowrap",
                  fontFamily: TYPE.lista.fontFamily,
                }}
              >
                <span
                  style={{
                    color: COLORS.green,
                    fontSize: 34,
                    opacity: sp,
                    transform: `scale(${0.6 + 0.4 * sp})`,
                  }}
                >
                  ✓
                </span>
                <span
                  style={{
                    color: COLORS.chalk,
                    fontSize: 38,
                    fontWeight: 400,
                  }}
                >
                  {name.slice(0, nameChars)}
                </span>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};
