// CTA final: texto tecleado a CPS_TITULO + subrayado dibujado de 0 a 100 %
// del ancho FINAL del texto (medido con un ref al nodo — el v1 subrayaba un
// ancho fijo y «EN PIZARRÓN» quedaba sin subrayar, ~80 %).
// Micro-loop del final: el subrayado se re-dibuja cada 1,5 s y la palabra
// «PIZARRÓN» pulsa 1,00→1,02 — la composición se mantiene estable pero viva.
import React from "react";
import { CPS_TITULO, useSceneClock } from "../../../brands/pizarron/anim";
import { COLORS } from "../../../brands/pizarron/theme";
import { TYPE } from "../../../brands/pizarron/type";

const RETRACE_SEC = 1.5; // ciclo de re-dibujo del subrayado
const RETRACE_DRAW = 0.55; // el re-trazo tarda lo mismo que un trazo

export const ChalkCTA: React.FC<{
  x: number; // izquierda del bloque centrado
  w: number; // ancho disponible (texto centrado)
  y: number;
  t: number;
  text: string;
  pulseWord?: string;
}> = ({ x, w, y, t, text, pulseWord = "PIZARRÓN" }) => {
  const tl = useSceneClock();
  const ref = React.useRef<HTMLSpanElement>(null);

  const typeSec = text.length / CPS_TITULO;
  const typeP = Math.max(0, Math.min(1, (tl - t) / typeSec));
  const chars = Math.floor(typeP * text.length);

  // ancho FINAL real del texto completo (ref desde el frame 1; fallback estimado)
  const finalW = ref.current?.offsetWidth ?? text.length * 29;

  // subrayado: sincronizado con el tipeo; tras 0,9 s de sostén, re-trazo cíclico
  const holdEnd = t + typeSec + 0.9;
  let underP: number;
  if (tl < holdEnd) {
    underP = typeP;
  } else {
    const loopT = (tl - holdEnd) % RETRACE_SEC;
    underP = Math.max(0, Math.min(1, loopT / RETRACE_DRAW));
  }

  // pulso de la palabra final (1,00→1,02, respiración de 1,5 s)
  const pulseStart = t + typeSec;
  const pulse =
    tl < pulseStart
      ? 1
      : 1 +
        0.02 *
          (0.5 - 0.5 * Math.cos((2 * Math.PI * (tl - pulseStart)) / 1.5));

  // parte fija + palabra pulsada
  const idx = pulseWord ? text.lastIndexOf(pulseWord) : -1;
  const head = idx >= 0 ? text.slice(0, idx) : text;
  const tail = idx >= 0 ? text.slice(idx) : "";
  const typedHead = head.slice(0, Math.max(0, Math.min(head.length, chars)));
  const typedTail = tail.slice(0, Math.max(0, Math.min(tail.length, chars - head.length)));

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        textAlign: "center",
      }}
    >
      <span
        ref={ref}
        style={{
          display: "inline-block",
          position: "relative",
          fontFamily: TYPE.titulo.fontFamily,
          fontWeight: TYPE.titulo.fontWeight,
          fontSize: 54,
          color: COLORS.red,
          whiteSpace: "pre",
        }}
      >
        {/* texto fantasma invisible: expone el ancho FINAL desde el frame 1 */}
        <span
          style={{
            visibility: "hidden",
            position: "absolute",
            left: 0,
            top: 0,
          }}
        >
          {text}
        </span>
        {typedHead}
        {tail ? (
          <span
            style={{
              display: "inline-block",
              transform: `scale(${pulse})`,
              transformOrigin: "50% 50%",
            }}
          >
            {typedTail}
          </span>
        ) : null}
      </span>
      <svg
        style={{
          position: "absolute",
          left: 0,
          top: 70,
          width: w,
          height: 20,
          overflow: "visible",
        }}
      >
        <line
          x1={w / 2 - finalW / 2}
          y1={8}
          x2={w / 2 - finalW / 2 + finalW * underP}
          y2={4}
          stroke={COLORS.red}
          strokeWidth={5}
          strokeLinecap="round"
          opacity={tl < t ? 0 : 1}
        />
      </svg>
    </div>
  );
};
