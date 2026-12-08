// RealTestCard: la prueba práctica de la herramienta, en tres filas:
// ENTRADA (qué entra), EJECUCIÓN (comando mono) y SALIDA (output
// observable). Caja cyan con título arriba (patrón TestCard del kit);
// filas de altura fija, escalonadas. La salida teclea en verde para
// distinguirla del comando. L10: useCurrentFrame/interpolate, sin CSS.
import React from "react";
import {
  CPS_CODIGO,
  CPS_LISTA,
  STROKE_SEC,
} from "../../../brands/pizarron/anim";
import { COLORS } from "../../../brands/pizarron/theme";
import { ChalkBox } from "../../episodio-repos/components/ChalkBox";
import { ChalkText } from "../../episodio-repos/components/ChalkText";
import { RealTestSpec } from "../types";

const ROW_H = 96;
const LABEL_W = 260; // etiqueta fija a la izquierda (ENTRADA/EJECUCIÓN/SALIDA)

export const RealTestCard: React.FC<{
  x: number;
  y: number;
  w: number;
  t: number;
  test: RealTestSpec;
  exitSec?: number;
}> = ({ x, y, w, t, test, exitSec }) => {
  const startY = y + 116;
  const rows: [string, string, string, "lista" | "codigo", number, number][] = [
    ["ENTRADA", test.input, COLORS.chalk, "lista", CPS_LISTA, 34],
    ["EJECUCIÓN", `$ ${test.command}`, COLORS.cyan, "codigo", CPS_CODIGO, 34],
    ["SALIDA", test.output, COLORS.green, "lista", CPS_LISTA, 34],
  ];
  const h = startY - y + rows.length * ROW_H + 16;
  return (
    <>
      <ChalkBox
        x={x}
        y={y}
        w={w}
        h={h}
        t={t}
        color={COLORS.cyan}
        title="PRUEBA REAL"
        titleColor={COLORS.cyan}
        titleSize={40}
        titleAt="top"
        exitSec={exitSec}
      />
      {rows.map(([label, content, color, kind, cps, size], i) => {
        const rowT = t + STROKE_SEC + 0.3 + i * 1.9;
        return (
          <React.Fragment key={label}>
            <ChalkText
              text={label}
              x={x + 32}
              y={startY + i * ROW_H}
              maxWidth={LABEL_W - 32}
              fontSize={30}
              color={COLORS.gray}
              kind="titulo"
              cps={CPS_LISTA}
              t={rowT}
              exitSec={exitSec}
            />
            <ChalkText
              text={content}
              x={x + LABEL_W}
              y={startY + i * ROW_H - 4}
              maxWidth={w - LABEL_W - 40}
              fontSize={size}
              color={color}
              kind={kind}
              cps={cps}
              t={rowT + 0.3}
              exitSec={exitSec}
            />
          </React.Fragment>
        );
      })}
    </>
  );
};
