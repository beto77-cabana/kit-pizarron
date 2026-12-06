// Jerarquía tipográfica del canal (decisión de sistema, informe externo §8):
// títulos y rótulos en mayúsculas condensadas (LXGW WenKai Medium),
// contenido de listas en la variante redondeada (LXGW WenKai Regular),
// código en monoespaciada (LXGW WenKai Mono).
// LXGW WenKai es caligráfica: "condensada" = MAYÚSCULAS + peso 500,
// "redondeada" = minúsculas/manuscrita + peso 400.
export const TYPE = {
  titulo: {
    fontFamily: "'LXGW WenKai', 'Noto Sans', sans-serif",
    fontWeight: 500, // Medium: rótulos en mayúsculas
    upper: true,
  },
  lista: {
    fontFamily: "'LXGW WenKai', 'Noto Sans', sans-serif",
    fontWeight: 400, // Regular: contenido redondeado
    upper: false,
  },
  codigo: {
    fontFamily: "'LXGW WenKai Mono', monospace",
    fontWeight: 400,
    upper: false,
  },
  karaoke: {
    fontFamily: "'LXGW WenKai', 'Noto Sans', sans-serif",
    fontWeight: 500, // legibilidad a 42px en movimiento
    upper: false,
  },
} as const;

export const FONT_FACES = `
  @font-face {
    font-family: 'LXGW WenKai';
    src: url('/fonts/LXGWWenKai-Regular.ttf') format('truetype');
    font-weight: 400;
  }
  @font-face {
    font-family: 'LXGW WenKai';
    src: url('/fonts/LXGWWenKai-Medium.ttf') format('truetype');
    font-weight: 500;
  }
  @font-face {
    font-family: 'LXGW WenKai Mono';
    src: url('/fonts/LXGWWenKaiMono-Regular.ttf') format('truetype');
    font-weight: 400;
  }
`;
