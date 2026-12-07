// VerdictCard: el veredicto final del video. Etiqueta grande de una de las
// cuatro válidas (PROBAR / ESPERAR / SOLO TÉCNICOS / NO RECOMENDADO) +
// "para quién sirve" + "próximo paso". El color lo decide la etiqueta:
// PROBAR=verde, ESPERAR=amarillo, SOLO_TÉCNICOS=cyan, NO RECOMENDADO=rojo.
// El rect se deriva de la tinta (L4): etiqueta 76 px + 2 filas de texto.
import React from "react";
import { CPS_LISTA, CPS_TITULO, STROKE_SEC } from "../../../brands/pizarron/anim";
import { COLORS } from "../../../brands/pizarron/theme";
import { TYPE } from "../../../brands/pizarron/type";
import { measureInk, inkCenterBaseline, PAD_V } from "../../episodio-repos/layout/centerInk";
import { ChalkPath } from "../../episodio-repos/components/ChalkPath";
import { ChalkText } from "../../episodio-repos/components/ChalkText";
import { FinalVerdict } from "../types";

export const VERDICT_COLOR: Record<string, string> = {
  PROBAR: COLORS.green,
  ESPERAR: COLORS.yellow,
  "SOLO TÉCNICOS": COLORS.cyan,
  "NO RECOMENDADO": COLORS.red,
};

export const VerdictCard: React.FC<{
  x: number;
  y: number;
  w: number;
  t: number;
  verdict: FinalVerdict;
  exitSec?: number;
}> = ({ x, y, w, t, verdict, exitSec }) => {
  const color = VERDICT_COLOR[verdict.label] ?? COLORS.chalk;
  const fam = TYPE.titulo.fontFamily;
  const wgt = TYPE.titulo.fontWeight;
  const labelInk = measureInk(verdict.label, fam, 76, wgt);
  const whoInk = measureInk(`Para quién: ${verdict.forWhom}`, TYPE.lista.fontFamily, 40, TYPE.lista.fontWeight);
  const stepInk = measureInk(`Próximo paso: ${verdict.nextStep}`, TYPE.lista.fontFamily, 40, TYPE.lista.fontWeight);
  const inkH =
    labelInk.ascent + labelInk.descent + 24 +
    whoInk.ascent + whoInk.descent + 16 + stepInk.ascent + stepInk.descent;
  const boxH = Math.ceil(inkH + 2 * PAD_V + 24);
  const labelT = t + STROKE_SEC * 0.6;
  return (
    <>
      <ChalkPath
        draw={(rc) =>
          rc.rectangle(0, 0, w, boxH, {
            stroke: color,
            strokeWidth: 5,
            roughness: 1.0,
            seed: 97,
          }) as unknown as SVGGElement
        }
        x={x}
        y={y}
        w={w}
        h={boxH}
        t={t}
        dur={STROKE_SEC}
        color={color}
        strokeWidth={5}
        exitSec={exitSec}
      />
      {/* etiqueta del veredicto: tinta centrada, 76 px, tecleada */}
      <ChalkText
        text={verdict.label}
        x={x}
        y={y}
        maxWidth={w}
        align="center"
        baselineY={inkCenterBaseline(y + PAD_V + (labelInk.ascent + labelInk.descent) / 2, labelInk)}
        fontSize={76}
        color={color}
        kind="titulo"
        cps={CPS_TITULO}
        t={labelT}
        exitSec={exitSec}
      />
      <ChalkText
        text={`Para quién: ${verdict.forWhom}`}
        x={x}
        y={y}
        maxWidth={w}
        align="center"
        baselineY={inkCenterBaseline(
          y + boxH - PAD_V - stepInk.ascent - stepInk.descent - 16 - (whoInk.ascent + whoInk.descent) / 2,
          whoInk
        )}
        fontSize={40}
        color={COLORS.chalk}
        kind="lista"
        cps={CPS_LISTA}
        t={labelT + verdict.label.length / CPS_TITULO + 0.3}
        exitSec={exitSec}
      />
      <ChalkText
        text={`Próximo paso: ${verdict.nextStep}`}
        x={x}
        y={y}
        maxWidth={w}
        align="center"
        baselineY={inkCenterBaseline(
          y + boxH - PAD_V - (stepInk.ascent + stepInk.descent) / 2,
          stepInk
        )}
        fontSize={40}
        color={COLORS.chalk}
        kind="lista"
        cps={CPS_LISTA}
        t={labelT + verdict.label.length / CPS_TITULO + 0.6}
        exitSec={exitSec}
      />
    </>
  );
};
