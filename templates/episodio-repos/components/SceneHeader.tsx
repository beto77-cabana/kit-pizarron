// Encabezado de escena: título tecleado a CPS_TITULO + subrayado dibujado
// DESPUÉS de que el título termina + chips a la derecha (fade escalonado).
import React from "react";
import { interpolate } from "remotion";
import { CPS_TITULO, EASE, STROKE_SEC, useSceneClock } from "../../../brands/pizarron/anim";
import { COLORS } from "../../../brands/pizarron/theme";
import { ChalkPath } from "./ChalkPath";
import { ChalkText } from "./ChalkText";

export const SceneHeader: React.FC<{
  title: string;
  t: number;
  right1?: string;
  right1Color?: string;
  right2?: string;
  right2Color?: string;
  titleY?: number;
  underlineW?: number;
  badgePopAt?: number; // fallback sin StarEvidence: badge a 1,3x + subrayado
}> = ({
  title,
  t,
  right1,
  right1Color = COLORS.yellow,
  right2,
  right2Color = COLORS.gray,
  titleY = 86,
  underlineW = 760,
  badgePopAt,
}) => {
  const typeSec = title.length / CPS_TITULO;
  // badge a 1,3x en el beat (fallback: no hay recorte verificado de stars)
  const clock = useSceneClock();
  const badgePop =
    badgePopAt === undefined
      ? 0
      : interpolate(clock, [badgePopAt, badgePopAt + 0.3], [0, 1], {
          easing: EASE,
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  return (
    <>
      <ChalkText
        text={title}
        x={96}
        y={titleY}
        t={t}
        fontSize={64}
        color={COLORS.chalk}
        kind="titulo"
        cps={CPS_TITULO}
      />
      {/* subrayado cuando el título termina de escribirse */}
      <ChalkPath
        draw={(rc) =>
          rc.line(6, 10, underlineW, 4, {
            stroke: COLORS.yellow,
            strokeWidth: 4.5,
            roughness: 1.6,
            seed: 41,
          }) as unknown as SVGGElement
        }
        x={100}
        y={titleY + 74}
        w={underlineW + 12}
        h={24}
        t={t + typeSec}
        dur={STROKE_SEC}
        color={COLORS.yellow}
        strokeWidth={4.5}
      />
      {right1 ? (
        <div
          style={{
            position: "absolute",
            left: 1024,
            top: titleY + 4,
            width: 800,
            transformOrigin: "right top",
            transform: `scale(${1 + 0.3 * badgePop})`,
          }}
        >
          <ChalkText
            text={right1}
            x={0}
            y={0}
            maxWidth={800}
            align="right"
            t={t + typeSec * 0.3}
            fontSize={52}
            color={right1Color}
            kind="titulo"
            mode="fade"
          />
        </div>
      ) : null}
      {badgePopAt !== undefined ? (
        /* subrayado de tiza bajo el badge (fallback, STROKE_SEC) */
        <ChalkPath
          draw={(rc) =>
            rc.line(4, 8, 560, 2, {
              stroke: COLORS.yellow,
              strokeWidth: 4.5,
              roughness: 1.5,
              seed: 61,
            }) as unknown as SVGGElement
          }
          x={1224}
          y={titleY + 58}
          w={568}
          h={16}
          t={badgePopAt}
          dur={STROKE_SEC}
          color={COLORS.yellow}
          strokeWidth={4.5}
        />
      ) : null}

      {right2 ? (
        <ChalkText
          text={right2}
          x={1024}
          y={titleY + 66}
          maxWidth={800}
          align="right"
          t={t + typeSec * 0.45}
          fontSize={38}
          color={right2Color}
          mode="fade"
        />
      ) : null}
    </>
  );
};
