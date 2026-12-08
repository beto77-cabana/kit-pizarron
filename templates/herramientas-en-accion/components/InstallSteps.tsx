// InstallSteps: la instalación de una herramienta en 3-5 pasos. Tarjeta
// propia (caja verde "INSTALACIÓN") con una fila por paso: número en círculo
// de tiza + etiqueta + comando principal en mono (cyan) + check ✓ o fallo ✗
// al terminar el paso. Filas escalonadas; cada comando teclea a CPS_CODIGO.
// La altura de cada fila es FIJA (patrón GrowthCard/TestCard del kit); la
// caja se deriva del número de pasos. Nada de CSS animation (L10).
import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  CPS_CODIGO,
  CPS_LISTA,
  STROKE_SEC,
  useSceneClock,
} from "../../../brands/pizarron/anim";
import { COLORS } from "../../../brands/pizarron/theme";
import { TYPE } from "../../../brands/pizarron/type";
import { inkCenterBaseline, measureInk } from "../../episodio-repos/layout/centerInk";
import { ChalkBox } from "../../episodio-repos/components/ChalkBox";
import { ChalkText } from "../../episodio-repos/components/ChalkText";
import { ChalkEllipse } from "../../episodio-repos/components/ChalkEllipse";
import { InstallStep } from "../types";

const ROW_H = 92; // etiqueta (36) + comando (32) de una línea cada uno
const CMD_FONT = 32;

export const InstallSteps: React.FC<{
  x: number;
  y: number;
  w: number;
  t: number;
  steps: InstallStep[];
  requirements?: string; // requisitos (viñeta bajo el título)
  exitSec?: number;
}> = ({ x, y, w, t, steps, requirements, exitSec }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tl = useSceneClock();
  const startY = y + (requirements ? 176 : 116);
  const h = startY - y + steps.length * ROW_H + 20;
  return (
    <>
      <ChalkBox
        x={x}
        y={y}
        w={w}
        h={h}
        t={t}
        color={COLORS.green}
        title="INSTALACIÓN"
        titleColor={COLORS.green}
        titleSize={40}
        titleAt="top"
        exitSec={exitSec}
      />
      {requirements ? (
        <ChalkText
          text={`requisitos: ${requirements}`}
          x={x + 36}
          y={y + 96}
          maxWidth={w - 72}
          fontSize={32}
          color={COLORS.gray}
          kind="lista"
          cps={CPS_LISTA}
          t={t + STROKE_SEC + 0.2}
          exitSec={exitSec}
        />
      ) : null}
      {steps.map((s, i) => {
        const rowT = t + STROKE_SEC + 0.4 + (requirements ? 0.9 : 0) + i * 2.2;
        const cmdT = rowT + s.label.length / CPS_LISTA + 0.25;
        const doneT =
          s.command
            ? cmdT + s.command.length / CPS_CODIGO + 0.25
            : rowT + s.label.length / CPS_LISTA + 0.35;
        const ok = s.outcome === "check";
        const sp = spring({
          frame: frame - Math.round(doneT * fps),
          fps,
          config: { damping: 200, stiffness: 240, mass: 1 },
        });
        return (
          <React.Fragment key={i}>
            {/* número del paso en círculo de tiza */}
            <ChalkEllipse
              x={x + 28}
              y={startY + i * ROW_H + 4}
              w={56}
              h={56}
              t={rowT}
              color={COLORS.green}
              strokeWidth={3}
              dur={0.4}
            />
            <ChalkText
              text={`${i + 1}`}
              x={x + 28}
              y={0}
              baselineY={
                inkCenterBaseline(
                  startY + i * ROW_H + 32,
                  measureInk(`${i + 1}`, TYPE.titulo.fontFamily, 34, TYPE.titulo.fontWeight)
                )
              }
              maxWidth={56}
              align="center"
              t={rowT + 0.2}
              fontSize={34}
              color={COLORS.green}
              kind="titulo"
              exitSec={exitSec}
            />
            {/* etiqueta del paso */}
            <ChalkText
              text={s.label}
              x={x + 104}
              y={startY + i * ROW_H - 6}
              maxWidth={w - 200}
              fontSize={36}
              color={COLORS.chalk}
              kind="lista"
              cps={CPS_LISTA}
              t={rowT + 0.2}
              exitSec={exitSec}
            />
            {/* comando principal del paso, mono, cyan */}
            {s.command ? (
              <ChalkText
                text={`$ ${s.command}`}
                x={x + 104}
                y={startY + i * ROW_H + 38}
                maxWidth={w - 200}
                fontSize={CMD_FONT}
                color={COLORS.cyan}
                kind="codigo"
                cps={CPS_CODIGO}
                t={cmdT}
                exitSec={exitSec}
              />
            ) : null}
            {/* check ✓ / fallo ✗ al terminar el paso (spring, solo entradas) */}
            {tl >= doneT ? (
              <div
                style={{
                  position: "absolute",
                  left: x + w - 72,
                  top: startY + i * ROW_H - 4,
                  fontFamily: TYPE.titulo.fontFamily,
                  fontWeight: TYPE.titulo.fontWeight,
                  fontSize: 44,
                  color: ok ? COLORS.green : COLORS.red,
                  transform: `scale(${0.7 + 0.3 * sp})`,
                  opacity: sp,
                }}
              >
                {ok ? "✓" : "✗"}
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
    </>
  );
};
