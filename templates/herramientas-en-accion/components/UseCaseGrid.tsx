// UseCaseGrid: 3-5 casos de uso REALES de la herramienta (qué está haciendo
// la gente), en grilla de 2 columnas. Cada caso es una celda con viñeta de
// tiza (spring) + texto con ancho acotado (pre-wrap, sin caja: no hay rect
// que medir, la celda no solapa porque el ancho lo fija la grilla). Entrada
// escalonada por celda. L10: useCurrentFrame/spring, sin CSS animation.
import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { EXIT_SEC, useSceneClock } from "../../../brands/pizarron/anim";
import { COLORS } from "../../../brands/pizarron/theme";
import { TYPE } from "../../../brands/pizarron/type";

export const UseCaseGrid: React.FC<{
  x: number;
  y: number;
  w: number;
  t: number;
  cases: string[]; // 3-5 casos de uso (una línea cada uno)
  fontSize?: number;
  cols?: 1 | 2;
  exitSec?: number;
}> = ({ x, y, w, t, cases, fontSize = 34, cols = 2, exitSec }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tl = useSceneClock();
  const cellW = Math.floor((w - 40) / cols);
  const rowH = 86;
  return (
    <>
      {cases.slice(0, 5).map((c, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const cellT = t + i * 1.4;
        const sp = spring({
          frame: frame - Math.round(cellT * fps),
          fps,
          config: { damping: 200, stiffness: 200, mass: 1 },
        });
        const chars =
          tl < cellT
            ? 0
            : Math.floor(
                Math.min(1, (tl - cellT - 0.15) / (c.length / 18)) * c.length
              );
        const out =
          exitSec === undefined
            ? 1
            : Math.max(0, 1 - (tl - exitSec) / EXIT_SEC);
        if (out <= 0) return null;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + col * (cellW + 40),
              top: y + row * rowH,
              width: cellW,
              display: "flex",
              alignItems: "flex-start",
              opacity: Math.min(sp, out),
            }}
          >
            <div
              style={{
                fontSize: fontSize * 1.05,
                color: COLORS.violet,
                width: fontSize * 1.2,
                lineHeight: `${fontSize * 1.25}px`,
                textAlign: "center",
                transform: `translateY(${(1 - sp) * 12}px) scale(${0.7 + 0.3 * sp})`,
              }}
            >
              ›
            </div>
            <div
              style={{
                fontSize,
                lineHeight: `${fontSize * 1.25}px`,
                color: COLORS.chalk,
                fontWeight: TYPE.lista.fontWeight,
                fontFamily: TYPE.lista.fontFamily,
                whiteSpace: "pre-wrap",
                maxWidth: cellW - fontSize * 1.2,
              }}
            >
              {c.slice(0, chars)}
            </div>
          </div>
        );
      })}
    </>
  );
};
