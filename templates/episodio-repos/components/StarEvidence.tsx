// Beat de evidencia de estrellas (arreglo 1 / S1): recorte pre-generado y
// OCR-verificado del bloque About, con la fila «Nk stars» al 20 % de la
// altura del activo. La elipse amarilla se dibuja en coordenadas fijas
// sobre el tercio superior del contenido CONTENIDO (contain), sin zoom ni
// cálculo en runtime: ningún círculo puede caer donde no hay número.
// Entrada CARD_IN 0,96→1,00 (nunca por encima de 1,0); elipse progresiva.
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
import { ChalkEllipse } from "./ChalkEllipse";

export const StarEvidence: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  t: number;
  asset: string;
  naturalW: number;
  naturalH: number;
  exitSec?: number;
}> = ({ x, y, w, h, t, asset, naturalW, naturalH, exitSec }) => {
  const tl = useSceneClock();
  const p = interpolate(tl, [t, t + CARD_IN_SEC], [0, 1], {
    easing: FADE_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const out =
    exitSec === undefined
      ? 1
      : interpolate(tl, [exitSec, exitSec + EXIT_SEC], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  if (p <= 0 || out <= 0) return null;

  const PAD = 10;
  // rect del contenido contenido (contain): la fila stars quedó al 20 %
  const iw = w - 2 * PAD;
  const ih = h - 2 * PAD;
  const sc = Math.min(iw / naturalW, ih / naturalH);
  const dw = naturalW * sc;
  const dh = naturalH * sc;
  const ox = PAD + (iw - dw) / 2;
  const oy = PAD + (ih - dh) / 2;
  // elipse fija: centro (dw/2, dh*0.20) — la fila de estrellas del recorte
  const ex = x + ox + dw * 0.05;
  const ey = y + oy + dh * 0.2 - dh * 0.2;
  const ew = dw * 0.9;
  const eh = dh * 0.4;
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
          transform: `scale(${0.96 + 0.04 * p})`,
        }}
      >
        <Img
          src={asset}
          style={{
            position: "absolute",
            left: PAD,
            top: PAD,
            width: iw,
            height: ih,
            objectFit: "contain",
            borderRadius: 8,
          }}
        />
      </div>
      {/* marco de tiza al asentarse la tarjeta */}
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
        color={COLORS.cyan}
        strokeWidth={3}
        opacity={0.9 * out}
      />
      {/* elipse de tiza (progresiva) sobre el tercio superior: la fila stars */}
      <ChalkEllipse
        x={ex}
        y={ey}
        w={ew}
        h={eh}
        t={t + CARD_IN_SEC + 0.25}
        color={COLORS.yellow}
        strokeWidth={5}
        dur={STROKE_SEC}
      />
    </>
  );
};
