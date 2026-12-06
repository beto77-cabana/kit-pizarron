// Banda de impacto: contorno dibujado (patrón correcto del v1, 47,0-47,4 s)
// + el texto interior se TECLEA a CPS_TITULO desde el 60% del trazo
// (en el v1 saltaba de golpe — defecto 2 del informe).
import React from "react";
import { CPS_TITULO, STROKE_SEC } from "../../../brands/pizarron/anim";
import { TYPE } from "../../../brands/pizarron/type";
import { inkCenterBaseline, measureInk, PAD_V } from "../layout/centerInk";
import { ChalkText } from "./ChalkText";
import { COLORS } from "../../../brands/pizarron/theme";
import { ChalkPath } from "./ChalkPath";

export const ImpactBand: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  t: number;
  label: string;
  amount: string;
  amountColor?: string;
  boxColor?: string;
}> = ({
  x,
  y,
  w,
  h,
  t,
  label,
  amount,
  amountColor = COLORS.green,
  boxColor = COLORS.green,
}) => {
  const textT = t + STROKE_SEC * 0.6;
  // v5 (defecto A): cada texto centrado por TINTA con la MISMA medición
  // con la que se renderiza (measureInk de centerInk, cadena COMPLETA,
  // memoizada por texto|familia|peso|tamaño); el ancho medido de la
  // etiqueta posiciona el importe. El tecleo lo lleva ChalkText (cps).
  const labelText = `${label}:`;
  const labelInk = measureInk(
    labelText,
    TYPE.titulo.fontFamily,
    46,
    TYPE.titulo.fontWeight
  );
  const amountInk = measureInk(
    amount,
    TYPE.titulo.fontFamily,
    58,
    TYPE.titulo.fontWeight
  );
  // Parte B (v6): el rect se CALCULA a partir de la tinta, nunca al revés.
  //   altura_caja = tinta + 2×PAD_V · rect_top = inkTop − PAD_V
  // La tinta de la etiqueta y del importe se centra en el centro de la ZONA
  // disponible (y + h/2), así que el rect derivado también queda centrado.
  // Con la tinta real (~46 px) la banda mide 78 px: igual que la zona
  // asignada, no hay que recolocar nada.
  const inkH = Math.max(
    labelInk.ascent + labelInk.descent,
    amountInk.ascent + amountInk.descent
  );
  const boxH = Math.ceil(inkH + 2 * PAD_V);
  const rectTop = Math.round(y + h / 2 - boxH / 2);

  return (
    <>
      <ChalkPath
        draw={(rc) =>
          rc.rectangle(0, 0, w, boxH, {
            stroke: boxColor,
            strokeWidth: 4.5,
            roughness: 1.0,
            seed: 33,
          }) as unknown as SVGGElement
        }
        x={x}
        y={rectTop}
        w={w}
        h={boxH}
        t={t}
        dur={STROKE_SEC}
        color={boxColor}
        strokeWidth={4.5}
      />
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: w,
          height: h,
          fontFamily: TYPE.titulo.fontFamily,
        }}
      >
        <ChalkText
          text={labelText}
          x={44}
          y={0}
          baselineY={inkCenterBaseline(h / 2, labelInk)}
          t={textT}
          fontSize={46}
          color={COLORS.chalk}
          kind="titulo"
          cps={CPS_TITULO}
        />
        <ChalkText
          text={amount}
          x={44 + labelInk.width + 36}
          y={0}
          baselineY={inkCenterBaseline(h / 2, amountInk)}
          t={textT + (label.length + 1) / CPS_TITULO}
          fontSize={58}
          color={amountColor}
          kind="titulo"
          cps={CPS_TITULO}
        />
      </div>
    </>
  );
};
