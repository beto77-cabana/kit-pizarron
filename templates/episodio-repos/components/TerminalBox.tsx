// Terminal de tiza: caja blanca + comando monoespaciado tecleado a CPS_CODIGO
// + cursor que parpadea (0,5 s on / 0,5 s off, desde useCurrentFrame).
// shrinkT: beat en el que se reduce a escala 0,8 (se aparta del CTA).
import React from "react";
import { interpolate } from "remotion";
import {
  CPS_CODIGO,
  EASE,
  STROKE_SEC,
  useSceneClock,
} from "../../../brands/pizarron/anim";
import { COLORS } from "../../../brands/pizarron/theme";
import { TYPE } from "../../../brands/pizarron/type";
import { inkCenterBaseline, measureInk } from "../layout/centerInk";
import { ChalkPath } from "./ChalkPath";

export const TerminalBox: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  t: number;
  text: string;
  shrinkT?: number; // reduce a 0,8 y sube 14 px (evita el solape con el CTA)
}> = ({ x, y, w, h, t, text, shrinkT }) => {
  const tl = useSceneClock();
  const textT = t + STROKE_SEC * 0.6;
  const cmdInk = measureInk(text, TYPE.codigo.fontFamily, 44, 400);
  const chars =
    tl < textT
      ? 0
      : Math.floor(
          Math.min(1, (tl - textT) / (text.length / CPS_CODIGO)) * text.length
        );
  // cursor: parpadeo 0,5 s on / 0,5 s off (nunca CSS animation)
  const cursorOn = (tl - textT) % 1.0 < 0.5;
  // beat de reducción
  const sh =
    shrinkT === undefined
      ? 0
      : interpolate(tl, [shrinkT, shrinkT + 0.5], [0, 1], {
          easing: EASE,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  const scale = 1 - 0.2 * sh;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y - 14 * sh,
        width: w,
        height: h,
        transform: `scale(${scale})`,
        transformOrigin: "50% 50%",
      }}
    >
      <ChalkPath
        draw={(rc) =>
          rc.rectangle(4, 4, w - 8, h - 8, {
            stroke: COLORS.chalk,
            strokeWidth: 3,
            roughness: 1.4,
            seed: 81,
          }) as unknown as SVGGElement
        }
        x={0}
        y={0}
        w={w}
        h={h}
        t={t}
        dur={STROKE_SEC}
        color={COLORS.chalk}
        strokeWidth={3}
      />
      {/* v5 (defecto A): comando centrado por TINTA — línea base exacta
          (fontMetrics del canvas) en el centro de la caja, lineHeight 1 */}
      <div
        style={{
          position: "absolute",
          left: 40,
          top:
            inkCenterBaseline(h / 2, cmdInk) -
            ((44 - (cmdInk.fontAscent + cmdInk.fontDescent)) / 2 +
              cmdInk.fontAscent),
          fontFamily: TYPE.codigo.fontFamily,
          fontSize: 44,
          lineHeight: 1,
          color: COLORS.cyan,
          whiteSpace: "pre",
        }}
      >
        {text.slice(0, chars)}
        <span
          style={{
            opacity: chars >= text.length && cursorOn ? 1 : 0,
            color: COLORS.cyan,
          }}
        >
          ▌
        </span>
      </div>
    </div>
  );
};
