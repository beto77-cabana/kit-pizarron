// TestCard: la tarjeta de una prueba real (entrada → resultado visible).
// Caja con título arriba (id de la prueba) + viñeta de caso de uso + cifra
// de resultado en la banda inferior. Reutiliza ChalkBox/ChalkText/Bullet.
import React from "react";
import { CPS_LISTA, CPS_TITULO, STROKE_SEC } from "../../../brands/pizarron/anim";
import { COLORS } from "../../../brands/pizarron/theme";
import { ChalkText } from "../../episodio-repos/components/ChalkText";
import { ChalkBox } from "../../episodio-repos/components/ChalkBox";
import { ChalkBullet } from "../../episodio-repos/components/ChalkBullet";
import { RealTest } from "../types";

const TITLES: Record<string, string> = {
  test1: "PRUEBA 1 — CASO SENCILLO",
  test2: "PRUEBA 2 — MÁS EXIGENTE",
  test3: "PRUEBA 3 — CASO LÍMITE",
};

export const TestCard: React.FC<{
  x: number;
  y: number;
  w: number;
  t: number;
  test: RealTest;
  exitSec?: number;
}> = ({ x, y, w, t, test, exitSec }) => {
  const rowH = 56;
  const startY = y + 116;
  const h = startY - y + test.steps.length * rowH + 110;
  return (
    <>
      <ChalkBox
        x={x}
        y={y}
        w={w}
        h={h}
        t={t}
        color={COLORS.green}
        title={TITLES[test.id] ?? "PRUEBA"}
        titleColor={COLORS.green}
        titleSize={40}
        titleAt="top"
        exitSec={exitSec}
      />
      <ChalkBullet
        x={x + 40}
        y={startY}
        t={t + STROKE_SEC + 0.3}
        text={`Caso: ${test.useCase}`}
        color={COLORS.chalk}
        fontSize={40}
        exitSec={exitSec}
      />
      {test.steps.map((s, i) => (
        <ChalkBullet
          key={i}
          x={x + 70}
          y={startY + (i + 1) * rowH}
          t={t + STROKE_SEC + 0.6 + i * 0.75}
          text={s}
          color={COLORS.chalk}
          fontSize={36}
          exitSec={exitSec}
        />
      ))}
      {/* resultado: la cifra de cierre de la prueba */}
      <ChalkText
        text={`→ ${test.outcome}`}
        x={x + 40}
        y={y + h - 96}
        maxWidth={w - 80}
        fontSize={42}
        color={COLORS.yellow}
        kind="titulo"
        cps={CPS_TITULO}
        t={t + STROKE_SEC + 0.6 + test.steps.length * 0.75 + 0.4}
        exitSec={exitSec}
      />
    </>
  );
};
