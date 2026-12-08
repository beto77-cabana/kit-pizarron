// Motor de escenas del formato "herramientas-en-accion" (3 herramientas por
// video). Renderiza una escena del timeline data-driven con el MISMO motor
// visual del kit: reutiliza por import los componentes de tiza de
// templates/episodio-repos (L6: reuso controlado) + EvidenceCapture del
// formato repo-bajo-la-lupa (import compartido, sin modificarlo) y añade
// los propios del formato (OutcomePreview, InstallSteps, RealTestCard,
// UseCaseGrid, ToolVerdictCard, FinalComparisonTable, DifficultyBadge,
// CostBadge). Toda animación nace de useCurrentFrame() (L10); texto en
// cajas centrado por TINTA con centerInk (L4); sin CSS transition/animation.
import React from "react";
import { staticFile } from "remotion";
import { FONT_FACES } from "../../brands/pizarron/type";
import { TYPE } from "../../brands/pizarron/type";
import { Chalkboard } from "../episodio-repos/components/Chalkboard";
import { ChalkText } from "../episodio-repos/components/ChalkText";
import { ChalkBox } from "../episodio-repos/components/ChalkBox";
import { ChalkBullet } from "../episodio-repos/components/ChalkBullet";
import { ChalkStrike } from "../episodio-repos/components/ChalkStrike";
import { ChalkCircle } from "../episodio-repos/components/ChalkEllipse";
import { TerminalBox } from "../episodio-repos/components/TerminalBox";
import { SceneHeader } from "../episodio-repos/components/SceneHeader";
import { WordCaptions, CapWord } from "../episodio-repos/components/WordCaptions";
import { ProgressMarker } from "../episodio-repos/components/ProgressMarker";
import { ChalkCTA } from "../episodio-repos/components/ChalkCTA";
import { inkCenterBaseline, measureInk } from "../episodio-repos/layout/centerInk";
import { EvidenceCapture } from "../repo-bajo-la-lupa/components/EvidenceCapture";
import { OutcomePreview } from "./components/OutcomePreview";
import { InstallSteps } from "./components/InstallSteps";
import { RealTestCard } from "./components/RealTestCard";
import { UseCaseGrid } from "./components/UseCaseGrid";
import { ToolVerdictCard } from "./components/ToolVerdictCard";
import { FinalComparisonTable, ComparisonRow } from "./components/FinalComparisonTable";
import { DifficultyBadge } from "./components/DifficultyBadge";
import { CostBadge } from "./components/CostBadge";
import { RealTestSpec, Difficulty, CostKind, ToolVerdict } from "./types";

type El = any;
type Scene = any;

// El timeline lo inyecta el render/Root a través de la composición
// (defaultProps) o se carga del JSON del episodio. Para la prueba de humo
// usamos el timeline de ejemplo del formato.
import timeline from "./timeline_example.json";
const scenes: Scene[] = (timeline as any).scenes;
export const getScene = (id: string): Scene => {
  const s = scenes.find((x: Scene) => x.id === id);
  if (!s) throw new Error(`Escena no encontrada: ${id}`);
  return s;
};
export const setTimeline = (tl: { scenes: Scene[] }) => {
  // hook para tests/Root: permite montar otro timeline sin recargar módulo
  while (scenes.length) scenes.pop();
  scenes.push(...tl.scenes);
};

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
    // ---- círculo de estrellas: SOLO si el OCR leyó la cifra (regla del kit;
    // el generador no lo emite sin starsOcrVerified y el QA lo controla) ----
    case "starellipse":
      return (
        <ChalkCircle
          key={key}
          cx={el.cx}
          cy={el.cy}
          r={el.r}
          t={t}
          color={el.color}
          strokeWidth={el.strokeWidth}
        />
      );
    // ---- componentes propios del formato ----
    case "outcomepreview":
      return (
        <OutcomePreview
          key={key}
          x={el.x}
          y={el.y}
          w={el.width}
          t={t}
          toolName={el.toolName}
          result={el.result}
          before={el.before}
          accent={el.accent}
          exitSec={exit}
        />
      );
    case "installsteps":
      return (
        <InstallSteps
          key={key}
          x={el.x}
          y={el.y}
          w={el.width}
          t={t}
          steps={el.steps}
          requirements={el.requirements}
          exitSec={exit}
        />
      );
    case "realtest":
      return (
        <RealTestCard
          key={key}
          x={el.x}
          y={el.y}
          w={el.width}
          t={t}
          test={el.test as RealTestSpec}
          exitSec={exit}
        />
      );
    case "usecasegrid":
      return (
        <UseCaseGrid
          key={key}
          x={el.x}
          y={el.y}
          w={el.width}
          t={t}
          cases={el.cases}
          fontSize={el.fontSize}
          cols={el.cols}
          exitSec={exit}
        />
      );
    case "tooverdict":
      return (
        <ToolVerdictCard
          key={key}
          x={el.x}
          y={el.y}
          w={el.width}
          t={t}
          toolName={el.toolName}
          verdict={el.verdict as ToolVerdict}
          forWhom={el.forWhom}
          exitSec={exit}
        />
      );
    case "comparisontable":
      return (
        <FinalComparisonTable
          key={key}
          x={el.x}
          y={el.y}
          t={t}
          rows={el.rows as ComparisonRow[]}
          exitSec={exit}
        />
      );
    case "difficultybadge":
      return (
        <DifficultyBadge
          key={key}
          x={el.x}
          y={el.y}
          t={t}
          difficulty={el.difficulty as Difficulty}
          fontSize={el.fontSize}
          exitSec={exit}
        />
      );
    case "costbadge":
      return (
        <CostBadge
          key={key}
          x={el.x}
          y={el.y}
          t={t}
          cost={el.cost as CostKind}
          fontSize={el.fontSize}
          exitSec={exit}
        />
      );
    // ---- evidencia (capturas): componente del formato repo-bajo-la-lupa,
    //      import compartido, sin duplicar (L6) ----
    case "evidence":
      return (
        <EvidenceCapture
          key={key}
          x={el.x}
          y={el.y}
          w={el.width}
          h={el.height}
          t={t}
          asset={staticFile(el.asset)}
          tag={el.tag}
          naturalW={el.naturalW}
          naturalH={el.naturalH}
          pulseT={el.pulseTLocal}
          exitSec={exit}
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
