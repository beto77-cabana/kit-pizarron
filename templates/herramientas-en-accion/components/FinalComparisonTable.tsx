// FinalComparisonTable: la comparación final de las 3 herramientas.
// Tabla de tiza de 5 columnas (HERRAMIENTA · DIFICULTAD · MEJOR USO ·
// RIESGO · VEREDICTO) dibujada con roughjs línea a línea; las filas entran
// escalonadas. El texto de cada celda se auto-ajusta hacia abajo hasta 24 px
// (mínimo del sistema) para caber en UNA línea por celda, y se centra por
// TINTA dentro de su celda (L4). Veredicto coloreado por etiqueta.
import React from "react";
import { CPS_LISTA, STROKE_SEC } from "../../../brands/pizarron/anim";
import { COLORS } from "../../../brands/pizarron/theme";
import { TYPE } from "../../../brands/pizarron/type";
import { measureInk, inkCenterBaseline } from "../../episodio-repos/layout/centerInk";
import { ChalkPath } from "../../episodio-repos/components/ChalkPath";
import { ChalkText } from "../../episodio-repos/components/ChalkText";
import {
  DIFFICULTY_COLOR,
  DIFFICULTY_LABEL,
} from "./DifficultyBadge";
import { TOOL_VERDICT_COLOR } from "./ToolVerdictCard";
import { Difficulty, ToolVerdict } from "../types";

export interface ComparisonRow {
  name: string; // "RIPCUT"
  difficulty: Difficulty;
  bestUse: string; // mejor uso (corto, una línea)
  risk: string; // riesgo principal (corto, una línea)
  verdict: ToolVerdict;
}

// anchos de columna (suma 1720, de x=100 a x=1820: safe area exacta)
const COLS = [340, 250, 590, 300, 240];
const HEAD_H = 66;
const ROW_H = 106;
const MIN_FONT = 24; // mínimo del sistema (texto >= 24 px)

const fitSize = (text: string, fam: string, wgt: number, size: number, maxW: number) => {
  let s = size;
  while (s > MIN_FONT && measureInk(text, fam, s, wgt).width > maxW) s -= 1;
  return s;
};

export const FinalComparisonTable: React.FC<{
  x: number;
  y: number;
  t: number;
  rows: ComparisonRow[]; // 3 filas (una por herramienta)
  exitSec?: number;
}> = ({ x, y, t, rows, exitSec }) => {
  const w = COLS.reduce((a, b) => a + b, 0);
  const h = HEAD_H + rows.length * ROW_H;
  // offsets x de cada columna y de sus separadores
  const colX: number[] = [0];
  for (const c of COLS) colX.push(colX[colX.length - 1] + c);
  const line = (x1: number, y1: number, x2: number, y2: number, tt: number, color: string) => (
    <ChalkPath
      key={`${x1}-${y1}-${tt}`}
      draw={(rc) =>
        rc.line(0, 0, x2 - x1, y2 - y1, {
          stroke: color,
          strokeWidth: 3,
          roughness: 1.0,
          seed: 37,
        }) as unknown as SVGGElement
      }
      x={x + Math.min(x1, x2)}
      y={y + Math.min(y1, y2)}
      w={Math.abs(x2 - x1) || 1}
      h={Math.abs(y2 - y1) || 1}
      t={tt}
      dur={STROKE_SEC}
      color={color}
      strokeWidth={3}
      exitSec={exitSec}
    />
  );
  const cell = (
    text: string,
    col: number,
    rowY: number,
    rowH: number,
    tt: number,
    size: number,
    color: string,
    kind: "titulo" | "lista"
  ) => {
    const fam = TYPE[kind].fontFamily;
    const wgt = TYPE[kind].fontWeight;
    const maxW = COLS[col] - 28;
    const s = fitSize(text, fam, wgt, size, maxW);
    const ink = measureInk(text, fam, s, wgt);
    return (
      <ChalkText
        text={text}
        x={x + colX[col] + 14}
        y={y + rowY}
        baselineY={inkCenterBaseline(y + rowY + rowH / 2, ink)}
        maxWidth={maxW}
        align="center"
        fontSize={s}
        color={color}
        kind={kind}
        cps={CPS_LISTA}
        t={tt}
        exitSec={exitSec}
      />
    );
  };
  return (
    <>
      {/* contorno + rejilla, dibujados línea a línea */}
      {line(0, 0, w, 0, t, COLORS.chalk)}
      {line(0, h, w, h, t + 0.15, COLORS.chalk)}
      {line(0, 0, 0, h, t + 0.25, COLORS.chalk)}
      {line(w, 0, w, h, t + 0.35, COLORS.chalk)}
      {line(0, HEAD_H, w, HEAD_H, t + 0.45, COLORS.yellow)}
      {rows.map((_, i) =>
        line(0, HEAD_H + (i + 1) * ROW_H, w, HEAD_H + (i + 1) * ROW_H, t + 0.6 + i * 0.2, COLORS.gray)
      )}
      {[1, 2, 3, 4].map((ci) =>
        line(colX[ci], 0, colX[ci], h, t + 0.3 + ci * 0.12, COLORS.gray)
      )}
      {/* fila de encabezado */}
      {["HERRAMIENTA", "DIFICULTAD", "MEJOR USO", "RIESGO", "VEREDICTO"].map((hd, ci) =>
        cell(hd, ci, 0, HEAD_H, t + 0.7 + ci * 0.15, 30, COLORS.yellow, "titulo")
      )}
      {/* filas por herramienta, escalonadas */}
      {rows.map((r, i) => {
        const rowT = t + 1.4 + i * 1.7;
        const rowY = HEAD_H + i * ROW_H;
        return (
          <React.Fragment key={r.name}>
            {cell(r.name, 0, rowY, ROW_H, rowT, 38, COLORS.chalk, "titulo")}
            {cell(DIFFICULTY_LABEL[r.difficulty], 1, rowY, ROW_H, rowT + 0.25, 28, DIFFICULTY_COLOR[r.difficulty], "titulo")}
            {cell(r.bestUse, 2, rowY, ROW_H, rowT + 0.5, 30, COLORS.chalk, "lista")}
            {cell(r.risk, 3, rowY, ROW_H, rowT + 0.75, 28, COLORS.gray, "lista")}
            {cell(r.verdict, 4, rowY, ROW_H, rowT + 1.0, 32, TOOL_VERDICT_COLOR[r.verdict], "titulo")}
          </React.Fragment>
        );
      })}
    </>
  );
};
