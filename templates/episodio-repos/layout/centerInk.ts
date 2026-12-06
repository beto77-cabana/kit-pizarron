// Centro de tinta (v5, defectos A y B): TODA caja con texto centra la TINTA
// del texto (no su caja de línea) en el centro vertical del interior de la
// caja. La medición usa el canvas 2D del navegador de render:
//   ctx.measureText(cadenaCOMPLETA).actualBoundingBoxAscent/Descent
// (Remotion 4.0.548 no trae @remotion/layout-utils instalado; el canvas da
// los BoundingBox de la TINTA real, que es exactamente lo que hace falta).
// Memoizada con una Map módulo-nivel con clave texto|fuente|peso|tamaño:
// se mide una vez por elemento, NUNCA por frame, y SIEMPRE con la cadena
// COMPLETA (la geometría es fija; el tecleo parcial solo recorta el render).
export interface InkMetrics {
  ascent: number; // tinta sobre la línea base (actualBoundingBoxAscent)
  descent: number; // tinta bajo la línea base (actualBoundingBoxDescent)
  width: number;
  fontAscent: number; // métrica de FUENTE (hhea) para posicionar la línea base
  fontDescent: number;
}

let _ctx: CanvasRenderingContext2D | null = null;
const _cache = new Map<string, InkMetrics>();

export function measureInk(
  text: string,
  fontFamily: string,
  fontSize: number,
  fontWeight = 400
): InkMetrics {
  const key = `${text}|${fontFamily}|${fontWeight}|${fontSize}`;
  const hit = _cache.get(key);
  if (hit) return hit;
  if (!_ctx) {
    const cv = document.createElement("canvas");
    _ctx = cv.getContext("2d");
  }
  _ctx!.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
  const m = _ctx!.measureText(text);
  // 'Mg' siempre tiene ascendente y descendente de fuente
  const fm = _ctx!.measureText("Mg");
  const out: InkMetrics = {
    ascent: m.actualBoundingBoxAscent,
    descent: m.actualBoundingBoxDescent,
    width: m.width,
    fontAscent: fm.fontBoundingBoxAscent,
    fontDescent: fm.fontBoundingBoxDescent,
  };
  _cache.set(key, out);
  return out;
}

// Línea base que centra la TINTA en el centro vertical [top, top+height]:
//   inkTop = baseline - ascent;  inkBottom = baseline + descent
//   baseline = centro + (ascent - descent) / 2
export function inkCenterBaseline(
  centerY: number,
  m: Pick<InkMetrics, "ascent" | "descent">
): number {
  return centerY + (m.ascent - m.descent) / 2;
}

// Margen vertical MÍNIMO de tinta dentro de una caja (10 px de aire + 4 px
// de jitter máximo del trazo roughjs; defecto A, reglas 7 y 8 del brief).
export const INK_MARGIN_MIN = 14;

// Parte B (v6): colchón vertical del rect derivado de la tinta:
// 12 px de aire + 4 px de reserva por el jitter del trazo roughjs 1,0.
// Todo rect que contenga texto se calcula desde la tinta con este PAD_V.
export const PAD_V = 16;
