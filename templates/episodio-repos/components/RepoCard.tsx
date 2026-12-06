// Tarjeta blanca con captura (toma de evidencia).
// Gramática de entrada (informe externo, defecto 1): la imagen NUNCA aparece
// de golpe — entra con marco de tiza dibujado (STROKE_SEC) + fade 0→1 +
// escala 0,96→1,0 en CARD_IN_SEC, todo clampeado.
// v4 (arreglos 5-6 / S5 + brief 5): sin beat de zoom y sin círculo genérico
// (el círculo de estrellas vive en StarEvidence, OCR-verificado); la escala
// de entrada NUNCA pasa de 1,0 (el "push" 1,6→1,0 era el panel gigante).
import React from "react";
import { Img, interpolate } from "remotion";
import {
  CARD_IN_SEC,
  EXIT_SEC,
  FADE_EASE,
  STROKE_SEC,
  useSceneClock,
} from "../../../brands/pizarron/anim";
import { COLORS } from "../../../brands/pizarron/theme";
import { ChalkPath } from "./ChalkPath";

export const RepoCard: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  t: number;
  asset: string;
  pulseT?: number; // sostén: pulso de escala 1,00→1,03 del elemento activo
  exitSec?: number;
}> = ({ x, y, w, h, t, asset, pulseT, exitSec }) => {
  const tl = useSceneClock();

  // entrada: fade + escala 0,96→1,0 con curva gradual, SIEMPRE ≤ 1,0
  const p = interpolate(tl, [t, t + CARD_IN_SEC], [0, 1], {
    easing: FADE_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scaleIn = 0.96 + 0.04 * p;

  const out =
    exitSec === undefined
      ? 1
      : interpolate(tl, [exitSec, exitSec + EXIT_SEC], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  // sostén: pulso de escala 1,00→1,03→1,00 (0,8 s)
  const pulseP =
    pulseT === undefined
      ? 0
      : interpolate(tl, [pulseT, pulseT + 0.4, pulseT + 0.8], [0, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  if (p <= 0 || out <= 0) return null;

  const PAD = 10;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: w,
          height: h,
          opacity: Math.min(1, p * 1.05) * out,
          background: "#FFFFFF",
          borderRadius: 14,
          padding: PAD,
          boxShadow: "0 10px 34px rgba(0,0,0,0.5)",
          overflow: "hidden",
          transform: `scale(${scaleIn * (1 + 0.03 * pulseP)})`,
        }}
      >
        <Img
          src={asset}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "top left",
            borderRadius: 8,
          }}
        />
      </div>
      {/* marco de tiza dibujado al asentarse la tarjeta */}
      <ChalkPath
        draw={(rc) =>
          rc.rectangle(0, 0, w + 16, h + 16, {
            stroke: COLORS.cyan,
            strokeWidth: 3,
            roughness: 1.8,
            seed: 21,
          }) as unknown as SVGGElement
        }
        x={x - 8}
        y={y - 8}
        w={w + 16}
        h={h + 16}
        t={t + CARD_IN_SEC}
        dur={STROKE_SEC}
        color={COLORS.cyan}
        strokeWidth={3}
        opacity={out * 0.9}
      />
    </>
  );
};
