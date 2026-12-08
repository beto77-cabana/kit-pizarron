// DifficultyBadge: sello pequeño de dificultad de adopción
// (PRINCIPIANTE / INTERMEDIO / TÉCNICO). Etiqueta de tinta centrada (L4)
// dentro de un pill de tiza; el trazo se dibuja y la etiqueta teclea.
// Nada de CSS transition/animation (L10).
import React from "react";
import { CPS_LISTA, STROKE_SEC } from "../../../brands/pizarron/anim";
import { COLORS } from "../../../brands/pizarron/theme";
import { TYPE } from "../../../brands/pizarron/type";
import { inkCenterBaseline, measureInk, PAD_V } from "../../episodio-repos/layout/centerInk";
import { ChalkPath } from "../../episodio-repos/components/ChalkPath";
import { ChalkText } from "../../episodio-repos/components/ChalkText";
import { Difficulty } from "../types";

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  principiante: "PRINCIPIANTE",
  intermedio: "INTERMEDIO",
  tecnico: "TÉCNICO",
};

// principiante=verde (accesible), intermedio=amarillo, tecnico=cyan (duro).
export const DIFFICULTY_COLOR: Record<Difficulty, string> = {
  principiante: COLORS.green,
  intermedio: COLORS.yellow,
  tecnico: COLORS.cyan,
};

export const DifficultyBadge: React.FC<{
  x: number;
  y: number;
  t: number;
  difficulty: Difficulty;
  fontSize?: number;
  exitSec?: number;
}> = ({ x, y, t, difficulty, fontSize = 34, exitSec }) => {
  const label = DIFFICULTY_LABEL[difficulty];
  const color = DIFFICULTY_COLOR[difficulty];
  // L4: el rect del badge se deriva de la TINTA de la etiqueta completa.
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
            seed: 71,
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
