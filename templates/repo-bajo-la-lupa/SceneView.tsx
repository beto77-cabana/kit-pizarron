// Motor de escenas del formato "repo-bajo-la-lupa" (un repo por video).
// Renderiza una escena del timeline data-driven del nuevo formato con el
// MISMO motor visual del kit: reutiliza por import los componentes de tiza
// de templates/episodio-repos (L6: reuso controlado, sin duplicación) y
// añade los propios del formato (GrowthCard, TestCard, LimitationCard,
// VerdictCard, RepoIdentityCard, EvidenceCapture).
// Toda animación nace de useCurrentFrame() (L10); texto centrado por TINTA
// con centerInk (L4); sin CSS transition/animation.
import React from "react";
import { staticFile } from "remotion";
import { FONT_FACES } from "../../brands/pizarron/type";
import { Chalkboard } from "../episodio-repos/components/Chalkboard";
import { ChalkText } from "../episodio-repos/components/ChalkText";
import { ChalkBox } from "../episodio-repos/components/ChalkBox";
import { ChalkBullet } from "../episodio-repos/components/ChalkBullet";
import { ChalkStrike } from "../episodio-repos/components/ChalkStrike";
import { TerminalBox } from "../episodio-repos/components/TerminalBox";
import { SceneHeader } from "../episodio-repos/components/SceneHeader";
import { WordCaptions, CapWord } from "../episodio-repos/components/WordCaptions";
import { ProgressMarker } from "../episodio-repos/components/ProgressMarker";
import { ChalkCTA } from "../episodio-repos/components/ChalkCTA";
import { inkCenterBaseline, measureInk } from "../episodio-repos/layout/centerInk";
import { TYPE } from "../../brands/pizarron/type";
import { GrowthCard, GrowthRow } from "./components/GrowthCard";
import { RepoIdentityCard } from "./components/RepoIdentityCard";
import { TestCard } from "./components/TestCard";
import { LimitationCard } from "./components/LimitationCard";
import { VerdictCard } from "./components/VerdictCard";
import { EvidenceCapture } from "./components/EvidenceCapture";
import { RealTest } from "./types";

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
    case "growthcard":
      return (
        <GrowthCard
          key={key}
          x={el.x}
          y={el.y}
          w={el.width}
          t={t}
          title={el.title}
          rows={el.rows as GrowthRow[]}
          exitSec={exit}
        />
      );
    case "repoidentity":
      return (
        <RepoIdentityCard
          key={key}
          x={el.x}
          y={el.y}
          w={el.width}
          t={t}
          repo={el.repo}
          exitSec={exit}
        />
      );
    case "testcard":
      return (
        <TestCard
          key={key}
          x={el.x}
          y={el.y}
          w={el.width}
          t={t}
          test={el.test as RealTest}
          exitSec={exit}
        />
      );
    case "limitationcard":
      return (
        <LimitationCard
          key={key}
          x={el.x}
          y={el.y}
          w={el.width}
          t={t}
          limitation={el.limitation}
          exitSec={exit}
        />
      );
    case "verdictcard":
      return (
        <VerdictCard
          key={key}
          x={el.x}
          y={el.y}
          w={el.width}
          t={t}
          verdict={el.verdict}
          exitSec={exit}
        />
      );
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
