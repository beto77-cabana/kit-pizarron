// GrowthCard: cifras de crecimiento del repo (estrellas, 7/30 días,
// commits/releases recientes). Caja con título arriba (patrón aprobado del
// kit: trazo roughjs + contenido centrado por TINTA con centerInk).
// Toda animación con useCurrentFrame + interpolate clampeado (L10).
import React from "react";
import { CPS_LISTA, CPS_TITULO, STROKE_SEC } from "../../../brands/pizarron/anim";
import { COLORS } from "../../../brands/pizarron/theme";
import { TYPE } from "../../../brands/pizarron/type";
import { ChalkText } from "../../episodio-repos/components/ChalkText";
import { ChalkBox } from "../../episodio-repos/components/ChalkBox";

export interface GrowthRow {
  label: string; // "ESTRELLAS HOY" / "7 DÍAS" / "COMMITS (14 D) …
  value: string; // "12.480" / "+860" / "41"
  color?: string; // semántico del kit (verde positivo, rojo negativo)
}

export const GrowthCard: React.FC<{
  x: number;
  y: number;
  w: number;
  t: number;
  title?: string;
  rows: GrowthRow[];
  exitSec?: number;
}> = ({ x, y, w, t, title = "POR QUÉ ESTÁ CRECIENDO", rows, exitSec }) => {
  // filas a 64 px de alto desde el título; el ancho se reparte 60/40
  const rowH = 64;
  const startY = y + 120;
  return (
    <>
      <ChalkBox
        x={x}
        y={y}
        w={w}
        h={startY - y + rows.length * rowH + 24}
        t={t}
        color={COLORS.cyan}
        title={title}
        titleColor={COLORS.cyan}
        titleSize={40}
        titleAt="top"
        exitSec={exitSec}
      />
      {rows.map((r, i) => {
        // la etiqueta entra primero, el valor (cifra) 0,35 s después
        const rowT = t + STROKE_SEC + 0.25 + i * 0.75;
        return (
          <React.Fragment key={i}>
            <ChalkText
              text={r.label}
              x={x + 40}
              y={startY + i * rowH}
              maxWidth={w * 0.58}
              fontSize={40}
              color={COLORS.chalk}
              kind="lista"
              cps={CPS_LISTA}
              t={rowT}
              exitSec={exitSec}
            />
            <ChalkText
              text={r.value}
              x={x + w * 0.62}
              y={startY + i * rowH}
              maxWidth={w * 0.34}
              align="right"
              fontSize={46}
              color={r.color ?? COLORS.green}
              kind="titulo"
              cps={CPS_TITULO}
              t={rowT + 0.35}
              exitSec={exitSec}
            />
          </React.Fragment>
        );
      })}
    </>
  );
};
