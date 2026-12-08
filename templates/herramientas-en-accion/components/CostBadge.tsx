// CostBadge: sello pequeño de coste (GRATIS / REQUIERE API / FREEMIUM /
// PAGO). Mismo patrón que DifficultyBadge: rect de tiza + etiqueta con tinta
// centrada (L4). El QA impide que una herramienta con API key paga se
// presente como GRATIS (el control vive en qa_herramientas_en_accion.py).
import React from "react";
import { CPS_LISTA, STROKE_SEC } from "../../../brands/pizarron/anim";
import { COLORS } from "../../../brands/pizarron/theme";
import { TYPE } from "../../../brands/pizarron/type";
import { inkCenterBaseline, measureInk, PAD_V } from "../../episodio-repos/layout/centerInk";
import { ChalkPath } from "../../episodio-repos/components/ChalkPath";
import { ChalkText } from "../../episodio-repos/components/ChalkText";
import { CostKind } from "../types";

export const COST_LABEL: Record<CostKind, string> = {
  gratis: "GRATIS",
  "requiere-api": "REQUIERE API",
  freemium: "FREEMIUM",
  pago: "PAGO",
};

// gratis=verde; requiere-api=rojo (coste real); freemium=amarillo; pago=rojo.
export const COST_COLOR: Record<CostKind, string> = {
  gratis: COLORS.green,
  "requiere-api": COLORS.red,
  freemium: COLORS.yellow,
  pago: COLORS.red,
};

export const CostBadge: React.FC<{
  x: number;
  y: number;
  t: number;
  cost: CostKind;
  fontSize?: number;
  exitSec?: number;
}> = ({ x, y, t, cost, fontSize = 34, exitSec }) => {
  const label = COST_LABEL[cost];
  const color = COST_COLOR[cost];
  // L4: rect derivado de la TINTA de la etiqueta completa.
  const ink = measureInk(label, TYPE.titulo.fontFamily, fontSize, TYPE.titulo.fontWeight);
  const h = Math.ceil(ink.ascent + ink.descent + 2 * PAD_V);
  const w = Math.ceil(ink.width + 2 * PAD_V);
  return (
    <>
      <ChalkPath
        draw={(rc) =>
          rc.rectangle(0, 0, w, h, {
            stroke: color,
            strokeWidth: 3,
            roughness: 1.0,
            seed: 73,
          }) as unknown as SVGGElement
        }
        x={x}
        y={y}
        w={w}
        h={h}
        t={t}
        dur={STROKE_SEC}
        color={color}
        strokeWidth={3}
        exitSec={exitSec}
      />
      <ChalkText
        text={label}
        x={x}
        y={y}
        baselineY={inkCenterBaseline(y + h / 2, ink)}
        maxWidth={w}
        align="center"
        t={t + STROKE_SEC * 0.6}
        fontSize={fontSize}
        color={color}
        kind="titulo"
        cps={CPS_LISTA}
        exitSec={exitSec}
      />
    </>
  );
};
