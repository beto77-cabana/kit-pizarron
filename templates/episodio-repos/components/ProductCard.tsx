// Tarjeta del PRODUCTO: muestra el panel principal y, en el beat "cincuenta",
// cambia al menú de herramientas con un paneo vertical suave (translateY).
// El cambio respeta la regla de zona: el panel principal sale (EXIT_SEC),
// hay gap de 2 frames y recién entra el menú con la gramática de imagen.
import React from "react";
import { Img, interpolate } from "remotion";
import {
  EASE,
  EXIT_SEC,
  FADE_EASE,
  CARD_IN_SEC,
  ZONE_GAP_SEC,
  useSceneClock,
} from "../../../brands/pizarron/anim";
import { COLORS } from "../../../brands/pizarron/theme";
import { ChalkPath } from "./ChalkPath";

export const ProductCard: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  t: number;
  mainAsset: string; // panel principal (+ Add Files)
  menuAsset?: string; // menú de herramientas (paneo; opcional)
  menuT?: number; // trigger del beat del menú (opcional: sin beat, solo panel)
  panSec?: number; // duración del paneo (1,5-2 s)
  menuNaturalW?: number; // tamaño natural del recorte del menú (px)
  menuNaturalH?: number;
  pulseT?: number; // sostén: pulso de escala 1,00→1,03 del elemento activo
  exitSec?: number;
}> = ({
  x,
  y,
  w,
  h,
  t,
  mainAsset,
  menuAsset,
  menuT,
  panSec = 2.0,
  menuNaturalW = 470,
  menuNaturalH = 680,
  pulseT,
  exitSec,
}) => {
  const tl = useSceneClock();
  const hasMenu = menuT !== undefined && menuAsset !== undefined;

  // entrada de la tarjeta (con el panel principal): curva gradual FADE_EASE
  const p = interpolate(tl, [t, t + CARD_IN_SEC], [0, 1], {
    easing: FADE_EASE,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // salida del panel principal en el beat del menú (regla de zona)
  const mainOut = hasMenu
    ? interpolate(tl, [menuT!, menuT! + EXIT_SEC], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;
  // entrada del menú: tras la salida + gap (solo si la escena tiene beat de menú)
  const menuT0 = (menuT ?? 0) + EXIT_SEC + ZONE_GAP_SEC;
  const menuIn = hasMenu
    ? interpolate(tl, [menuT0, menuT0 + CARD_IN_SEC], [0, 1], {
        easing: FADE_EASE,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  // paneo vertical por el menú: HOLD inicial de 0,4 s en la región alta
  // (la que la voz nombra: PDF Tools / RECOMMENDED / Merge…) y después
  // desplazamiento suave con EASE. Regla general: todo paneo tiene hold.
  const PAN_HOLD = 0.4;
  const panP = hasMenu
    ? interpolate(tl, [menuT0 + PAN_HOLD, menuT0 + PAN_HOLD + panSec], [0, 1], {
        easing: EASE,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  const out =
    exitSec === undefined
      ? 1
      : interpolate(tl, [exitSec, exitSec + EXIT_SEC], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  // sostén: pulso de escala 1,00→1,03→1,00 (0,8 s) del elemento activo
  const pulseP =
    pulseT === undefined
      ? 0
      : interpolate(tl, [pulseT, pulseT + 0.4, pulseT + 0.8], [0, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  const pulseScale = 1 + 0.03 * pulseP;
  void EASE;

  if (p <= 0 || out <= 0) return null;

  const PAD = 10;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: w,
          height: h,
          opacity: Math.min(1, p * 1.05) * out,
          background: "#FFFFFF",
          borderRadius: 14,
          padding: PAD,
          boxShadow: "0 10px 34px rgba(0,0,0,0.5)",
          overflow: "hidden",
          transform: `scale(${(0.96 + 0.04 * p) * pulseScale})`,
        }}
      >
        {/* panel principal */}
        {mainOut > 0 ? (
          <Img
            src={mainAsset}
            style={{
              position: "absolute",
              inset: PAD,
              width: w - 2 * PAD,
              height: h - 2 * PAD,
              objectFit: "cover",
              objectPosition: "center",
              borderRadius: 8,
              opacity: mainOut,
            }}
          />
        ) : null}
        {/* menú con paneo vertical */}
        {menuAsset && menuIn > 0 ? (
          <div
            style={{
              position: "absolute",
              left: PAD,
              top: PAD,
              width: w - 2 * PAD,
              height: h - 2 * PAD,
              overflow: "hidden",
              borderRadius: 8,
              opacity: menuIn,
            }}
          >
            <Img
              src={menuAsset}
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: "100%",
                height: "auto", // escala completa del menú (texto ≥ 24 px)
                objectFit: "contain",
                objectPosition: "top left",
                // el paneo recorre el menú y REPOSA en la zona RECOMMENDED
                // (Merge, Compare, Compress…): 55 % de la profundidad
                transform: `translateY(${-panP *
                  0.55 *
                  Math.max(
                    0,
                    ((w - 2 * PAD) / menuNaturalW) * menuNaturalH -
                      (h - 2 * PAD)
                  )}px)`,
              }}
            />
          </div>
        ) : null}
      </div>
      {/* marco de tiza dibujado al asentarse */}
      <ChalkPath
        draw={(rc) =>
          rc.rectangle(0, 0, w + 16, h + 16, {
            stroke: COLORS.cyan,
            strokeWidth: 3,
            roughness: 1.8,
            seed: 21,
          }) as unknown as SVGGElement
        }
        x={x - 8}
        y={y - 8}
        w={w + 16}
        h={h + 16}
        t={t + CARD_IN_SEC}
        color={COLORS.cyan}
        strokeWidth={3}
        opacity={0.9 * out}
      />
    </>
  );
};
