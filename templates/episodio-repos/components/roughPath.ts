// Generación determinista de trazos roughjs: dado un callback de dibujo,
// devuelve el path d concatenado y su longitud EXACTA (getTotalLength).
import { useMemo } from "react";
import rough from "roughjs";

export type RC = ReturnType<typeof rough.svg>;
export type RoughDraw = (rc: RC) => SVGGElement;

export const useRoughPath = (draw: RoughDraw): { d: string; total: number } =>
  useMemo(() => {
    const holder = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "svg"
    );
    const rc = rough.svg(holder);
    const node = draw(rc);
    const d = Array.from(node.children)
      .map((c) => (c as SVGPathElement).getAttribute("d"))
      .filter((x): x is string => x !== null && x !== undefined)
      .join(" ");
    const probe = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "path"
    );
    probe.setAttribute("d", d);
    return { d, total: probe.getTotalLength() };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
