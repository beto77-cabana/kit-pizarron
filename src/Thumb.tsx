// Miniatura (1280×720): mismo lenguaje visual — título condensado en
// mayúsculas, «10 REPOS» en amarillo, caja de tiza tachada (alquiler).
// Sin capturas de pantalla. Solo un still (frame fijo); toda la animación
// nace de useCurrentFrame() como en el resto del sistema.
import React from "react";
import { AbsoluteFill, Composition, staticFile } from "remotion";
import { useSceneClock } from "../brands/pizarron/anim";
import { COLORS } from "../brands/pizarron/theme";
import { FONT_FACES, TYPE } from "../brands/pizarron/type";
import { ChalkPath } from "../templates/episodio-repos/components/ChalkPath";
import { ChalkStrike } from "../templates/episodio-repos/components/ChalkStrike";
import { Chalkboard } from "../templates/episodio-repos/components/Chalkboard";

export const THUMB: React.FC = () => {
  const tl = useSceneClock(); // 3 s de "escena": todo queda asentado al final
  const n = (text: string, t: number, cps = 18) => {
    const p = Math.max(0, Math.min(1, (tl - t) / (text.length / cps)));
    return text.slice(0, Math.floor(p * text.length));
  };
  const fade = (t: number) =>
    Math.max(0, Math.min(1, (tl - t) / 0.35));
  return (
    <AbsoluteFill style={{ transform: "scale(1)" }}>
      <style>{FONT_FACES}</style>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 40%, #0B0E14 0%, #07090D 70%)",
        }}
      />
      <svg
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.05 }}
      >
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
      <div
        style={{
          position: "absolute",
          left: 84,
          top: 74,
          fontFamily: TYPE.titulo.fontFamily,
          fontWeight: 500,
          fontSize: 172,
          color: COLORS.yellow,
          letterSpacing: 4,
        }}
      >
        {n("10 REPOS", 0.1)}
      </div>
      <div
        style={{
          position: "absolute",
          left: 88,
          top: 288,
          fontFamily: TYPE.titulo.fontFamily,
          fontWeight: 500,
          fontSize: 92,
          color: COLORS.chalk,
        }}
      >
        {n("TU VIDA DIGITAL", 0.5)}
      </div>
      <div
        style={{
          position: "absolute",
          left: 88,
          top: 404,
          fontFamily: TYPE.titulo.fontFamily,
          fontWeight: 500,
          fontSize: 108,
          color: COLORS.red,
        }}
      >
        {n("EN ALQUILER", 0.9)}
      </div>
      {/* caja de tiza tachada: el "alquiler" queda cancelado */}
      <ChalkPath
        draw={(rc) =>
          rc.rectangle(0, 0, 1090, 148, {
            stroke: COLORS.chalk,
            strokeWidth: 6,
            roughness: 1.8,
            seed: 5,
          }) as unknown as SVGGElement
        }
        x={70}
        y={388}
        w={1110}
        h={168}
        t={0.8}
        dur={0.55}
        color={COLORS.chalk}
        strokeWidth={6}
      />
      <ChalkStrike x1={96} y1={452} x2={1020} y2={436} t={1.7} strokeWidth={9} />
      <ChalkStrike x1={110} y1={500} x2={1030} y2={512} t={1.95} strokeWidth={9} />
      <div
        style={{
          position: "absolute",
          left: 88,
          top: 596,
          fontFamily: TYPE.titulo.fontFamily,
          fontWeight: 500,
          fontSize: 52,
          color: COLORS.green,
          opacity: fade(1.6),
        }}
      >
        {n("GRATIS · EN TU SERVIDOR", 1.5)}
      </div>
    </AbsoluteFill>
  );
};
