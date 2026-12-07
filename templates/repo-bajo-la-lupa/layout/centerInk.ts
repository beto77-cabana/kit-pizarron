// Reexport del helper único de medición de tinta (L4): la plantilla nueva
// NO define su propia medición — todo el kit comparte centerInk.
export {
  measureInk,
  inkCenterBaseline,
  INK_MARGIN_MIN,
  PAD_V,
  type InkMetrics,
} from "../../episodio-repos/layout/centerInk";
