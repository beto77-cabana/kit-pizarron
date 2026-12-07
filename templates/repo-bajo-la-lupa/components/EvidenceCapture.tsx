// EvidenceCapture: captura de evidencia de una prueba real, con densidad y
// legibilidad garantizadas por el QA (texto >= 24 px, densidad >= 12 %).
// Reutiliza la gramática de entrada del RepoCard del formato viejo (marco
// de tiza dibujado + fade + escala 0,96→1,0 en CARD_IN_SEC, nunca > 1,0)
// y añade el sello "EVIDENCIA" con el id de la prueba en la esquina.
import React from "react";
import { interpolate } from "remotion";
import {
  CARD_IN_SEC,
  EXIT_SEC,
  FADE_EASE,
  STROKE_SEC,
  useSceneClock,
} from "../../../brands/pizarron/anim";
import { COLORS } from "../../../brands/pizarron/theme";
import { TYPE } from "../../../brands/pizarron/type";
import { inkCenterBaseline, measureInk } from "../../episodio-repos/layout/centerInk";
import { ChalkPath } from "../../episodio-repos/components/ChalkPath";
import { ChalkText } from "../../episodio-repos/components/ChalkText";
import { Img } from "remotion";

export const EvidenceCapture: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  t: number;
  asset: string; // staticFile(...) ya resuelto por el SceneView
  tag: string; // "EVIDENCIA 1" | "TERMINAL" …
  naturalW: number;
  naturalH: number;
  pulseT?: number; // sostén de zonas largas
  exitSec?: number;
}> = ({ x, y, w, h, t, asset, tag, naturalW, naturalH, pulseT, exitSec }) => {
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
  const pulseP =
    pulseT === undefined
      ? 0
      : interpolate(tl, [pulseT, pulseT + 0.4, pulseT + 0.8], [0, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  if (p <= 0 || out <= 0) return null;

  const PAD = 10;
  const tagInk = measureInk(tag, TYPE.titulo.fontFamily, 34, TYPE.titulo.fontWeight);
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
          transform: `scale(${(0.96 + 0.04 * p) * (1 + 0.03 * pulseP)})`,
        }}
      >
        {/* el contenido CONTENIDO (contain) para no recortar texto */}
        <Img
          src={asset}
          style={{
            position: "absolute",
            inset: PAD,
            width: w - 2 * PAD,
            height: h - 2 * PAD,
            objectFit: "contain",
            objectPosition: "top left",
            borderRadius: 8,
          }}
        />
        {/* sello EVIDENCIA (overlay pequeño, esquina inferior izquierda) */}
        <div
          style={{
            position: "absolute",
            left: PAD,
            bottom: PAD,
            background: "rgba(7,9,13,0.75)",
            borderRadius: 6,
            padding: "4px 12px",
            opacity: Math.min(1, p * 1.05) * out,
          }}
        >
          <span
            style={{
              fontFamily: TYPE.titulo.fontFamily,
              fontWeight: TYPE.titulo.fontWeight,
              fontSize: 30,
              color: COLORS.yellow,
            }}
          >
            {tag}
          </span>
        </div>
      </div>
      {/* marco de tiza al asentarse la captura (patrón aprobado) */}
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
        opacity={0.9 * out}
      />
      {/* subrayado bajo el sello, tinta centrada (L4) */}
      <ChalkText
        text={tag}
        x={x + PAD}
        y={y}
        baselineY={inkCenterBaseline(y + h + 44, tagInk)}
        maxWidth={w}
        fontSize={34}
        color={COLORS.yellow}
        kind="titulo"
        mode="fade"
        t={t + CARD_IN_SEC + 0.2}
        exitSec={exitSec}
      />
    </>
  );
};
