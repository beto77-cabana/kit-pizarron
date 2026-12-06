// Caja con borde "a mano" (roughjs, un solo subpath) + título tecleado.
// El título arranca cuando el trazo llega al 60%.
import React from "react";
import { CPS_TITULO, STROKE_SEC } from "../../../brands/pizarron/anim";
import { COLORS } from "../../../brands/pizarron/theme";
import { TYPE } from "../../../brands/pizarron/type";
import { INK_MARGIN_MIN, inkCenterBaseline, measureInk } from "../layout/centerInk";
import { ChalkPath } from "./ChalkPath";
import { ChalkText } from "./ChalkText";

export const ChalkBox: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  t: number;
  color?: string;
  strokeWidth?: number;
  roughness?: number;
  seed?: number;
  title?: string;
  titleColor?: string;
  titleSize?: number;
  titleAlign?: "left" | "center";
  titleAt?: "top" | "center"; // v5: cajas con hijos → título arriba (medido)
  exitSec?: number;
}> = ({
  x,
  y,
  w,
  h,
  t,
  color = COLORS.chalk,
  strokeWidth = 4,
  roughness = 1.6,
  seed = 7,
  title,
  titleColor,
  titleSize = 44,
  titleAlign = "center",
  titleAt = "center",
  exitSec,
}) => {
  // el título teclea desde el 60% del trazo del contorno
  const titleT = t + STROKE_SEC * 0.6;
  const pad = 10;
  // v5 (defecto A): sin titleY. Centrado por TINTA de la cadena COMPLETA:
  // baseline = centroInterior + (ascent - descent)/2. Auto-ajuste medido
  // con el canvas (la relación 0,63 px/char es solo pre-chequeo), salto a
  // 2 líneas al mínimo de 34 px, y ALTURA que garantiza >= 14 px de aire
  // (10 de margen + 4 de jitter del trazo roughjs) arriba y abajo.
  const innerW = w - 24;
  const fam = TYPE.titulo.fontFamily;
  const wgt = TYPE.titulo.fontWeight;
  let lines: string[] = [title ?? ""];
  let sizeFit = titleSize;
  if (title) {
    while (sizeFit > 34 && measureInk(title, fam, sizeFit, wgt).width > 0.92 * innerW) {
      sizeFit -= 1;
    }
    if (measureInk(title, fam, sizeFit, wgt).width > 0.92 * innerW && title.includes(" ")) {
      // mínimo de 34 px y aún no cabe: partir en 2 líneas por el espacio
      // más cercano a la mitad (geometría fija, medida con la cadena final)
      const sp = title.indexOf(" ", Math.floor(title.length / 2));
      const cut = sp === -1 ? title.lastIndexOf(" ") : sp;
      lines = [title.slice(0, cut), title.slice(cut + 1)];
    }
  }
  const mLines = lines.map((ln) => measureInk(ln, fam, sizeFit, wgt));
  const inkH =
    mLines.length === 1
      ? mLines[0].ascent + mLines[0].descent
      : mLines[0].ascent + 10 + mLines[1].ascent + mLines[1].descent;
  // altura mínima: tinta + 2×14 px de aire + 20 px de geometría del trazo
  const hFit = Math.max(h, Math.ceil(inkH + 2 * INK_MARGIN_MIN + 20));
  const centerY = y + (hFit - 20) / 2;
  return (
    <>
      <ChalkPath
        draw={(rc) =>
          rc.rectangle(pad, pad, w - 2 * pad, hFit - 2 * pad, {
            stroke: color,
            strokeWidth,
            roughness,
            seed,
          }) as unknown as SVGGElement
        }
        x={x - pad}
        y={y - pad}
        w={w}
        h={hFit}
        t={t}
        dur={STROKE_SEC}
        color={color}
        strokeWidth={strokeWidth}
        exitSec={exitSec}
      />
      {title
        ? lines.map((ln, i) => {
            const m = mLines[i];
            const base =
              titleAt === "top"
                ? // cajas con hijos: la tinta del título a 14 px del borde
                  y + 20 + INK_MARGIN_MIN + m.ascent + (i === 0 ? 0 : mLines[0].ascent + 10 + m.ascent - m.ascent)
                : lines.length === 1
                ? inkCenterBaseline(centerY, m)
                : // 2 líneas: el BLOQUE de tinta centrado, línea a línea
                  centerY -
                  inkH / 2 +
                  (i === 0 ? m.ascent : mLines[0].ascent + 10 + m.ascent);
            return (
              <ChalkText
                key={i}
                text={ln}
                x={titleAlign === "center" ? x : x + 24}
                y={y}
                baselineY={base}
                maxWidth={innerW}
                align={titleAlign}
                t={titleT + i * 0.5}
                fontSize={sizeFit}
                color={titleColor ?? color}
                kind="titulo"
                cps={CPS_TITULO}
                exitSec={exitSec}
              />
            );
          })
        : null}
    </>
  );
};
