// Motor de escenas v2: renderiza una escena del timeline (data-driven).
// Toda animación nace de useCurrentFrame() vía los componentes de tiza.
// Cada elemento conoce trigger (tLocal) y salida (exitTLocal).
import React from "react";
import { staticFile } from "remotion";
import { COLORS } from "../../brands/pizarron/theme";
import { ChalkArrow } from "./components/ChalkArrow";
import { ChalkBox } from "./components/ChalkBox";
import { ChalkBullet } from "./components/ChalkBullet";
import { ChalkCTA } from "./components/ChalkCTA";
import { ChalkEllipse } from "./components/ChalkEllipse";
import { ChalkPath } from "./components/ChalkPath";
import { ChalkStrike } from "./components/ChalkStrike";
import { ChalkText } from "./components/ChalkText";
import { Chalkboard } from "./components/Chalkboard";
import { ImpactBand } from "./components/ImpactBand";
import { INK_MARGIN_MIN, inkCenterBaseline, measureInk } from "./layout/centerInk";
import { TYPE } from "../../brands/pizarron/type";
import { StarEvidence } from "./components/StarEvidence";
import { ProgressMarker } from "./components/ProgressMarker";
import { ProductCard } from "./components/ProductCard";
import { RecapList } from "./components/RecapList";
import { RepoCard } from "./components/RepoCard";
import { SceneHeader } from "./components/SceneHeader";
import { TerminalBox } from "./components/TerminalBox";
import { CapWord, WordCaptions } from "./components/WordCaptions";
import { FONT_FACES } from "../../brands/pizarron/type";
import timeline from "../../episodes/ep2/timeline.json";

type El = any;
type Scene = any;

const scenes: Scene[] = (timeline as any).scenes;
export const getScene = (id: string): Scene => {
  const s = scenes.find((x: Scene) => x.id === id);
  if (!s) throw new Error(`Escena no encontrada: ${id}`);
  return s;
};

// ---- diagrama vertical de 3 pasos (cajas + espina de flecha) ----
const Diagram: React.FC<{ el: El }> = ({ el }) => {
  const x = el.x as number;
  const y = el.y as number;
  const t = el.tLocal as number;
  const labels = el.items as string[];
  const BOX_X = x + 44;
  const BOX_W = (el.width as number) - 44;
  // v5 (defecto A): altura EFECTIVA por tinta medida (centerInk): tinta +
  // 2×14 px de aire + 20 px de geometría del trazo; apilado con GAP 8.
  // titleSize vuelve a 38 (el 34 era compensación del bug, no diseño).
  const GAP = 8;
  // BOX_H ahora es la altura EFECTIVA: con este nombre se corrigen solos el
  // apilado, la flecha y las alturas de las cajas
  const BOX_H = Math.max(
    62,
    ...labels.map((lb) => {
      const m = measureInk(lb, TYPE.titulo.fontFamily, 38, TYPE.titulo.fontWeight);
      return Math.ceil(m.ascent + m.descent + 2 * INK_MARGIN_MIN + 20);
    })
  );
  const color = el.color || COLORS.chalk;
  const lastBottom = y + labels.length * BOX_H + (labels.length - 1) * GAP;
  return (
    <>
      <ChalkArrow
        x1={x + 14}
        y1={y + BOX_H / 2}
        x2={x + 14}
        y2={lastBottom - BOX_H / 2}
        t={t + 0.2}
        dur={0.5}
        color={COLORS.yellow}
        strokeWidth={3.5}
      />
      {labels.map((label, i) => (
        <ChalkBox
          key={i}
          x={BOX_X}
          y={y + i * (BOX_H + GAP)}
          w={BOX_W}
          h={BOX_H}
          t={t + i * 0.75}
          color={color}
          strokeWidth={3}
          roughness={1}
          seed={60 + i}
          title={label}
          titleColor={color}
          titleSize={38}
        />
      ))}
    </>
  );
};

// ---- servidor ajeno (doodle: caja + flecha) ----
const ServerDoodle: React.FC<{ el: El }> = ({ el }) => (
  <>
    <ChalkBox
      x={el.x}
      y={el.y}
      w={el.width}
      h={el.height}
      t={el.tLocal}
      color={el.color}
      strokeWidth={3}
      roughness={1}
      seed={71}
      title={el.label}
      titleColor={el.color}
      titleSize={38}
      exitSec={el.exitTLocal}
    />
    <ChalkArrow
      x1={el.arrowFrom[0]}
      y1={el.arrowFrom[1]}
      x2={el.arrowTo[0]}
      y2={el.arrowTo[1]}
      t={el.tLocal + 0.35}
      dur={0.35}
      color={el.color}
      strokeWidth={3}
    />
  </>
);

const renderElement = (el: El, key: number) => {
  const t = el.tLocal;
  const exit = el.exitTLocal;
  switch (el.type) {
    case "title":
    case "text":
    case "item":
    case "fade":
      return (
        <ChalkText
          key={key}
          text={el.text}
          x={el.x}
          y={el.y}
          t={t}
          fontSize={el.fontSize}
          color={el.color}
          kind={el.kind || "titulo"}
          // v6/FASE-2b: centerInk → la línea base se deriva de la TINTA
          // medida en el navegador dentro de la zona [y, y+height]
          baselineY={
            el.centerInk
              ? inkCenterBaseline(
                  el.y + el.height / 2,
                  measureInk(
                    el.text,
                    TYPE[(el.kind || "titulo") as keyof typeof TYPE].fontFamily,
                    el.fontSize,
                    TYPE[(el.kind || "titulo") as keyof typeof TYPE].fontWeight
                  )
                )
              : el.baselineY
          }
          family={el.family}
          weight={el.weight}
          maxWidth={el.width}
          align={el.align || "left"}
          mode={el.type === "fade" ? "fade" : "type"}
          cps={el.cps}
          exitSec={exit}
          pop={el.pop}
          lineHeight={el.type === "item" ? 56 : undefined}
        />
      );
    case "underline":
      return (
        <ChalkPath
          key={key}
          draw={(rc) =>
            rc.linearPath(
              [
                [0, 8],
                [el.width - 10, 0],
              ],
              { stroke: el.color, strokeWidth: 4.5, roughness: 1.6, seed: 41 }
            ) as unknown as SVGGElement
          }
          x={el.x}
          y={el.y}
          w={el.width}
          h={20}
          t={t}
          color={el.color}
          strokeWidth={4.5}
          exitSec={exit}
        />
      );
    case "separator":
      // línea de tiza fina (sobre la fila del total, etc.)
      return (
        <ChalkPath
          key={key}
          draw={(rc) =>
            rc.line(0, 4, el.width, 0, {
              stroke: el.color || COLORS.chalk,
              strokeWidth: 2.5,
              roughness: 1.2,
              seed: 45,
            }) as unknown as SVGGElement
          }
          x={el.x}
          y={el.y}
          w={el.width}
          h={10}
          t={t}
          color={el.color || COLORS.chalk}
          strokeWidth={2.5}
          exitSec={exit}
        />
      );
    case "box":
      return (
        <ChalkBox
          key={key}
          x={el.x}
          y={el.y}
          w={el.width}
          h={el.height}
          t={t}
          color={el.color}
          title={el.title}
          titleColor={el.titleColor}
          titleSize={el.titleSize || 44}
          titleAt={el.titleAt}
          exitSec={exit}
        />
      );
    case "bullet":
      return (
        <ChalkBullet
          key={key}
          x={el.x}
          y={el.y}
          t={t}
          text={el.text}
          color={el.color}
          icon={el.icon}
          fontSize={el.fontSize || 40}
          exitSec={exit}
        />
      );
    case "strike":
      // un tachón individual, dibujado L→R en STRIKE_SEC
      return (
        <ChalkStrike
          key={key}
          x1={el.x}
          y1={el.y}
          x2={el.x + el.width}
          y2={el.y + el.height}
          t={t}
          color={el.color}
          strokeWidth={el.strokeWidth || 4.5}
        />
      );
    case "ellipse":
      return (
        <ChalkEllipse
          key={key}
          x={el.x}
          y={el.y}
          w={el.width}
          h={el.height}
          t={t}
          color={el.color}
          strokeWidth={4.5}
        />
      );
    case "arrow":
      return (
        <ChalkArrow
          key={key}
          x1={el.items[0][0]}
          y1={el.items[0][1]}
          x2={el.items[0][2]}
          y2={el.items[0][3]}
          t={t}
          color={el.color}
        />
      );
    case "server":
      return <ServerDoodle key={key} el={el} />;
    case "repocard":
      return (
        <RepoCard
          key={key}
          x={el.x}
          y={el.y}
          w={el.width}
          h={el.height}
          t={t}
          asset={staticFile(el.asset)}
          pulseT={el.pulseTLocal}
          exitSec={exit}
        />
      );
    case "starevidence":
      // arreglo 1 (S1): recorte OCR-verificado + elipse en coordenadas fijas
      return (
        <StarEvidence
          key={key}
          x={el.x}
          y={el.y}
          w={el.width}
          h={el.height}
          t={t}
          asset={staticFile(el.asset)}
          naturalW={el.naturalW}
          naturalH={el.naturalH}
          exitSec={exit}
        />
      );
    case "productcard":
      return (
        <ProductCard
          key={key}
          x={el.x}
          y={el.y}
          w={el.width}
          h={el.height}
          t={t}
          mainAsset={staticFile(el.mainAsset)}
          menuAsset={el.menuAsset ? staticFile(el.menuAsset) : undefined}
          menuT={el.menuTLocal}
          panSec={el.panSec}
          menuNaturalW={el.menuNaturalW}
          menuNaturalH={el.menuNaturalH}
          pulseT={el.pulseTLocal}
          exitSec={exit}
        />
      );
    case "diagram":
      return <Diagram key={key} el={el} />;
    case "impactband":
      return (
        <ImpactBand
          key={key}
          x={el.x}
          y={el.y}
          w={el.width}
          h={el.height}
          t={t}
          label={el.label}
          amount={el.amount}
          amountColor={el.amountColor}
          boxColor={el.boxColor}
        />
      );
    case "terminal":
      return (
        <TerminalBox
          key={key}
          x={el.x}
          y={el.y}
          w={el.width}
          h={el.height}
          t={t}
          text={el.text}
          shrinkT={el.shrinkTLocal}
        />
      );
    case "recap":
      return (
        <RecapList
          key={key}
          x={el.x}
          y={el.y}
          w={el.width}
          t={t}
          items={el.items}
          stagger={el.stagger}
          exitSec={exit}
        />
      );
    case "cta":
      return (
        <ChalkCTA
          key={key}
          x={el.x}
          w={el.width}
          y={el.y}
          t={t}
          text={el.text}
          pulseWord={el.pulseWord}
        />
      );
    case "progress":
      return (
        <ProgressMarker
          key={key}
          position={el.position}
          x={el.x}
          y={el.y}
          t={t}
        />
      );
    case "header":
      return (
        <SceneHeader
          key={key}
          title={el.text}
          t={t}
          right1={el.right1}
          right2={el.right2}
          underlineW={el.underlineW}
          badgePopAt={el.badgePopTLocal}
        />
      );
    default:
      return null;
  }
};

export const SceneView: React.FC<{ sceneId: string }> = ({ sceneId }) => {
  const scene = getScene(sceneId);
  return (
    <>
      <style>{FONT_FACES}</style>
      <Chalkboard />
      {scene.elements.map((el: El, i: number) => renderElement(el, i))}
      <WordCaptions
        words={scene.words as CapWord[]}
        sceneStartSec={scene.startSec}
      />
    </>
  );
};
