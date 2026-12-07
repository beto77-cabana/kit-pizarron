// RepoIdentityCard: cartel de identidad del repo (nombre, autor, licencia,
// lenguaje, estrellas). Caja con título arriba + filas etiqueta/valor.
// Reutiliza ChalkBox/ChalkText del formato viejo (import, no copia).
import React from "react";
import { CPS_LISTA, STROKE_SEC } from "../../../brands/pizarron/anim";
import { COLORS } from "../../../brands/pizarron/theme";
import { ChalkText } from "../../episodio-repos/components/ChalkText";
import { ChalkBox } from "../../episodio-repos/components/ChalkBox";
import { RepoIdentity } from "../types";

export const RepoIdentityCard: React.FC<{
  x: number;
  y: number;
  w: number;
  t: number;
  repo: RepoIdentity;
  exitSec?: number;
}> = ({ x, y, w, t, repo, exitSec }) => {
  const rows: [string, string][] = [
    ["AUTOR", repo.author],
    ["LENGUAJE", repo.language],
    ["LICENCIA", repo.license],
    ["ESTRELLAS", repo.stars.toLocaleString("es")],
  ];
  const rowH = 58;
  const startY = y + 110;
  return (
    <>
      <ChalkBox
        x={x}
        y={y}
        w={w}
        h={startY - y + rows.length * rowH + 24}
        t={t}
        color={COLORS.violet}
        title={repo.displayName}
        titleColor={COLORS.violet}
        titleSize={44}
        titleAt="top"
        exitSec={exitSec}
      />
      {rows.map(([label, value], i) => {
        const rowT = t + STROKE_SEC + 0.25 + i * 0.6;
        return (
          <React.Fragment key={label}>
            <ChalkText
              text={label}
              x={x + 36}
              y={startY + i * rowH}
              maxWidth={w * 0.45}
              fontSize={34}
              color={COLORS.gray}
              kind="lista"
              cps={CPS_LISTA}
              t={rowT}
              exitSec={exitSec}
            />
            <ChalkText
              text={value}
              x={x + w * 0.42}
              y={startY + i * rowH}
              maxWidth={w * 0.5}
              align="right"
              fontSize={40}
              color={COLORS.chalk}
              kind="lista"
              cps={CPS_LISTA}
              t={rowT + 0.3}
              exitSec={exitSec}
            />
          </React.Fragment>
        );
      })}
    </>
  );
};
