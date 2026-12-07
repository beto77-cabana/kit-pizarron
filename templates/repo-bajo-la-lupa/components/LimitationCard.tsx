// LimitationCard: limitación + impacto. Caja roja con título arriba y la
// pareja "qué falla" / "impacto" tecleada a CPS del sistema. La severidad
// marca el color del rótulo (leve=gris, media=amarillo, grave=rojo).
import React from "react";
import { CPS_LISTA, STROKE_SEC } from "../../../brands/pizarron/anim";
import { COLORS } from "../../../brands/pizarron/theme";
import { TYPE } from "../../../brands/pizarron/type";
import { measureInk, inkCenterBaseline, PAD_V } from "../../episodio-repos/layout/centerInk";
import { ChalkPath } from "../../episodio-repos/components/ChalkPath";
import { ChalkText } from "../../episodio-repos/components/ChalkText";
import { Limitation } from "../types";

const SEV_COLOR: Record<Limitation["severity"], string> = {
  leve: COLORS.gray,
  media: COLORS.yellow,
  grave: COLORS.red,
};

export const LimitationCard: React.FC<{
  x: number;
  y: number;
  w: number;
  t: number;
  limitation: Limitation;
  exitSec?: number;
}> = ({ x, y, w, t, limitation, exitSec }) => {
  // L4/Parte B: el rect se deriva de la TINTA (dos líneas de contenido):
  // tinta + 2×PAD_V, trazo con roughness 1,0. Nada de offset vertical fijo.
  const fam = TYPE.lista.fontFamily;
  const wgt = TYPE.lista.fontWeight;
  const m1 = measureInk(limitation.what, fam, 42, wgt);
  const m2 = measureInk(`↳ ${limitation.impact}`, fam, 38, wgt);
  const inkH = m1.ascent + m1.descent + 14 + m2.ascent + m2.descent;
  const boxH = Math.ceil(inkH + 2 * PAD_V + 16);
  const labelInk = measureInk(limitation.severity.toUpperCase(), TYPE.titulo.fontFamily, 30, TYPE.titulo.fontWeight);
  return (
    <>
      <ChalkPath
        draw={(rc) =>
          rc.rectangle(0, 0, w, boxH, {
            stroke: COLORS.red,
            strokeWidth: 3.5,
            roughness: 1.0,
            seed: 91,
          }) as unknown as SVGGElement
        }
        x={x}
        y={y}
        w={w}
        h={boxH}
        t={t}
        dur={STROKE_SEC}
        color={COLORS.red}
        strokeWidth={3.5}
        exitSec={exitSec}
      />
      {/* rótulo de severidad, centrado por tinta, con margen de aire */}
      <ChalkText
        text={limitation.severity.toUpperCase()}
        x={x + 36}
        y={y}
        baselineY={inkCenterBaseline(y + 30, labelInk)}
        maxWidth={w - 72}
        fontSize={30}
        color={SEV_COLOR[limitation.severity]}
        kind="titulo"
        cps={CPS_LISTA}
        t={t + STROKE_SEC * 0.6}
        exitSec={exitSec}
      />
      <ChalkText
        text={limitation.what}
        x={x + 130}
        y={y}
        baselineY={inkCenterBaseline(y + boxH / 2 - 10, m1)}
        maxWidth={w - 160}
        fontSize={42}
        color={COLORS.chalk}
        kind="lista"
        cps={CPS_LISTA}
        t={t + STROKE_SEC + 0.2}
        exitSec={exitSec}
      />
      <ChalkText
        text={`↳ ${limitation.impact}`}
        x={x + 130}
        y={y}
        baselineY={inkCenterBaseline(y + boxH / 2 + m1.ascent + 6, m2)}
        maxWidth={w - 160}
        fontSize={38}
        color={COLORS.gray}
        kind="lista"
        cps={CPS_LISTA}
        t={t + STROKE_SEC + 0.2 + limitation.what.length / CPS_LISTA + 0.2}
        exitSec={exitSec}
      />
    </>
  );
};
