// Viñeta de tiza: ícono con spring + texto tecleado a CPS_LISTA.
import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CPS_LISTA, EXIT_SEC, useSceneClock } from "../../../brands/pizarron/anim";
import { COLORS } from "../../../brands/pizarron/theme";

export const ChalkBullet: React.FC<{
  x: number;
  y: number;
  t: number;
  text: string;
  color?: string;
  icon?: string;
  iconColor?: string;
  fontSize?: number;
  exitSec?: number;
}> = ({
  x,
  y,
  t,
  text,
  color = COLORS.chalk,
  icon = "·",
  iconColor,
  fontSize = 40,
  exitSec,
}) => {
  const tl = useSceneClock();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // spring SOLO para la entrada del ícono (permitido: entradas y checks)
  const sp = spring({
    frame: frame - Math.round(t * fps),
    fps,
    config: { damping: 200, stiffness: 200, mass: 1 },
  });

  const n = text.length;
  const chars =
    tl < t ? 0 : Math.floor(Math.min(1, (tl - t) / (n / CPS_LISTA)) * n);
  const visible = text.slice(0, chars);

  // salida en EXIT_SEC (fade conjunto)
  const out =
    exitSec === undefined
      ? 1
      : Math.max(0, 1 - (tl - exitSec) / EXIT_SEC);

  if (out <= 0) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        display: "flex",
        alignItems: "flex-start",
        opacity: out,
      }}
    >
      <div
        style={{
          fontSize: fontSize * 1.05,
          color: iconColor ?? color,
          width: fontSize * 1.2,
          lineHeight: `${fontSize * 1.25}px`,
          textAlign: "center",
          opacity: sp,
          transform: `translateY(${(1 - sp) * 14}px) scale(${
            0.7 + 0.3 * sp
          })`,
        }}
      >
        {icon}
      </div>
      <div
        style={{
          fontSize,
          lineHeight: `${fontSize * 1.25}px`,
          color,
          fontWeight: 400, // variante redondeada para contenido de lista
          whiteSpace: "pre-wrap",
        }}
      >
        {visible}
      </div>
    </div>
  );
};
