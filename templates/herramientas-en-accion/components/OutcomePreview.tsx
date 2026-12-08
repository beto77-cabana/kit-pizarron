// OutcomePreview: el resultado final de una herramienta, antes de
// explicarla (hook del formato). Caja de tiza con el nombre de la
// herramienta arriba; dentro, "antes" (gris, tachado) y "después"
// (verde). La altura de la caja se deriva de la TINTA de las líneas
// completas (L4: nunca al revés). Entrada: trazo → título → líneas.
import React from "react";
import { CPS_LISTA, STROKE_SEC } from "../../../brands/pizarron/anim";
import { COLORS } from "../../../brands/pizarron/theme";
import { TYPE } from "../../../brands/pizarron/type";
import { inkCenterBaseline, measureInk, PAD_V } from "../../episodio-repos/layout/centerInk";
import { ChalkPath } from "../../episodio-repos/components/ChalkPath";
import { ChalkText } from "../../episodio-repos/components/ChalkText";
import { ChalkStrike } from "../../episodio-repos/components/ChalkStrike";

export const OutcomePreview: React.FC<{
  x: number;
  y: number;
  w: number;
  t: number;
  toolName: string; // "RIPCUT" (título de la tarjeta)
  /** resultado final observado (SIEMPRE: es lo que el hook promete) */
  result: string;
  /** el "antes" que se tacha; opcional (modo antes/después) */
  before?: string;
  accent?: string;
  exitSec?: number;
}> = ({ x, y, w, t, toolName, result, before, accent = COLORS.yellow, exitSec }) => {
  const fam = TYPE.lista.fontFamily;
  const wgt = TYPE.lista.fontWeight;
  const titleInk = measureInk(toolName, TYPE.titulo.fontFamily, 40, TYPE.titulo.fontWeight);
  const resInk = measureInk(`→ ${result}`, fam, 34, wgt);
  const beforeInk = before
    ? measureInk(`antes: ${before}`, fam, 30, wgt)
    : null;
  // L4: tinta total (título 40 + resultado 34 + antes 30 opcional) + PAD_V×2
  const innerTop = PAD_V + titleInk.ascent + titleInk.descent + 14;
  const inkH =
    titleInk.ascent + titleInk.descent + 14 +
    (beforeInk ? beforeInk.ascent + beforeInk.descent + 10 : 0) +
    resInk.ascent + resInk.descent;
  const h = Math.ceil(inkH + 2 * PAD_V);
  const resT = t + STROKE_SEC + 0.3 + (before ? 1.2 : 0);
  return (
    <>
      <ChalkPath
        draw={(rc) =>
          rc.rectangle(0, 0, w, h, {
            stroke: accent,
            strokeWidth: 3.5,
            roughness: 1.0,
            seed: 51,
          }) as unknown as SVGGElement
        }
        x={x}
        y={y}
        w={w}
        h={h}
        t={t}
        dur={STROKE_SEC}
        color={accent}
        strokeWidth={3.5}
        exitSec={exitSec}
      />
      <ChalkText
        text={toolName}
        x={x}
        y={y}
        baselineY={inkCenterBaseline(y + PAD_V + (titleInk.ascent + titleInk.descent) / 2, titleInk)}
        maxWidth={w}
        align="center"
        t={t + STROKE_SEC * 0.6}
        fontSize={40}
        color={accent}
        kind="titulo"
        cps={CPS_LISTA}
        exitSec={exitSec}
      />
      {before && beforeInk ? (
        <>
          <ChalkText
            text={`antes: ${before}`}
            x={x + 24}
            y={y}
            baselineY={inkCenterBaseline(y + innerTop + (beforeInk.ascent + beforeInk.descent) / 2, beforeInk)}
            maxWidth={w - 48}
            fontSize={30}
            color={COLORS.gray}
            kind="lista"
            cps={CPS_LISTA}
            t={t + STROKE_SEC + 0.25}
            exitSec={exitSec}
          />
          {/* el tachón llega DESPUÉS de que el "antes" esté escrito */}
          <ChalkStrike
            x1={x + 28}
            y1={y + innerTop + beforeInk.ascent + beforeInk.descent / 2}
            x2={x + w - 28}
            y2={y + innerTop + beforeInk.ascent + beforeInk.descent / 2 + 6}
            t={t + STROKE_SEC + 0.25 + before!.length / CPS_LISTA + 0.2}
            color={COLORS.red}
          />
        </>
      ) : null}
      <ChalkText
        text={`→ ${result}`}
        x={x + 24}
        y={y}
        baselineY={inkCenterBaseline(
          y + h - PAD_V - (resInk.ascent + resInk.descent) / 2,
          resInk
        )}
        maxWidth={w - 48}
        fontSize={34}
        color={COLORS.green}
        kind="lista"
        cps={CPS_LISTA}
        t={resT}
        exitSec={exitSec}
      />
    </>
  );
};
