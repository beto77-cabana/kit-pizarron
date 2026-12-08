// ToolVerdictCard: el veredicto de UNA herramienta (escena de herramienta y
// cierre). Cinco valores válidos: USAR / PROBAR / ESPERAR / SOLO TÉCNICOS /
// EVITAR. El color lo decide la etiqueta (ver mapping); el rect se deriva de
// la TINTA de las líneas completas (L4, patrón VerdictCard del kit).
import React from "react";
import { CPS_LISTA, CPS_TITULO, STROKE_SEC } from "../../../brands/pizarron/anim";
import { COLORS } from "../../../brands/pizarron/theme";
import { TYPE } from "../../../brands/pizarron/type";
import { measureInk, inkCenterBaseline, PAD_V } from "../../episodio-repos/layout/centerInk";
import { ChalkPath } from "../../episodio-repos/components/ChalkPath";
import { ChalkText } from "../../episodio-repos/components/ChalkText";
import { ToolVerdict } from "../types";

export const TOOL_VERDICT_COLOR: Record<ToolVerdict, string> = {
  USAR: COLORS.green,
  PROBAR: COLORS.cyan,
  ESPERAR: COLORS.yellow,
  "SOLO TÉCNICOS": COLORS.violet,
  EVITAR: COLORS.red,
};

export const ToolVerdictCard: React.FC<{
  x: number;
  y: number;
  w: number;
  t: number;
  toolName: string; // "RIPCUT" (rótulo sobre la etiqueta)
  verdict: ToolVerdict;
  forWhom: string; // para quién sirve (una línea)
  exitSec?: number;
}> = ({ x, y, w, t, toolName, verdict, forWhom, exitSec }) => {
  const color = TOOL_VERDICT_COLOR[verdict] ?? COLORS.chalk;
  const nameInk = measureInk(toolName, TYPE.titulo.fontFamily, 38, TYPE.titulo.fontWeight);
  const labelInk = measureInk(verdict, TYPE.titulo.fontFamily, 72, TYPE.titulo.fontWeight);
  const whoInk = measureInk(`para quién: ${forWhom}`, TYPE.lista.fontFamily, 36, TYPE.lista.fontWeight);
  const inkH =
    nameInk.ascent + nameInk.descent + 18 +
    labelInk.ascent + labelInk.descent + 20 +
    whoInk.ascent + whoInk.descent;
  const boxH = Math.ceil(inkH + 2 * PAD_V + 16);
  const labelT = t + STROKE_SEC * 0.6;
  const nameT = t + 0.15;
  const whoT =
    labelT + toolName.length / CPS_LISTA + verdict.length / CPS_TITULO + 0.5;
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
      {/* nombre de la herramienta (rótulo) */}
      <ChalkText
        text={toolName}
        x={x}
        y={y}
        baselineY={inkCenterBaseline(y + PAD_V + (nameInk.ascent + nameInk.descent) / 2, nameInk)}
        maxWidth={w}
        align="center"
        fontSize={38}
        color={COLORS.gray}
        kind="titulo"
        cps={CPS_LISTA}
        t={nameT}
        exitSec={exitSec}
      />
      {/* etiqueta del veredicto: tinta centrada, 72 px, tecleada */}
      <ChalkText
        text={verdict}
        x={x}
        y={y}
        maxWidth={w}
        align="center"
        baselineY={inkCenterBaseline(
          y + PAD_V + nameInk.ascent + nameInk.descent + 18 + (labelInk.ascent + labelInk.descent) / 2,
          labelInk
        )}
        fontSize={72}
        color={color}
        kind="titulo"
        cps={CPS_TITULO}
        t={labelT}
        exitSec={exitSec}
      />
      <ChalkText
        text={`para quién: ${forWhom}`}
        x={x}
        y={y}
        maxWidth={w}
        align="center"
        baselineY={inkCenterBaseline(
          y + boxH - PAD_V - (whoInk.ascent + whoInk.descent) / 2,
          whoInk
        )}
        fontSize={36}
        color={COLORS.chalk}
        kind="lista"
        cps={CPS_LISTA}
        t={whoT}
        exitSec={exitSec}
      />
    </>
  );
};
