// Reexport del helper ÚNICO de medición de tinta del kit (L4): un solo
// centerInk en todo el repo; este formato no duplica geometría.
export {
  measureInk,
  inkCenterBaseline,
  PAD_V,
  INK_MARGIN_MIN,
  type InkMetrics,
} from "../../episodio-repos/layout/centerInk";
