import { AbsoluteFill, Composition, Sequence } from "remotion";
import { SceneView, getScene } from "../templates/episodio-repos/SceneView";
import timeline from "../episodes/ep2/timeline.json";
import { THUMB } from "./Thumb";
// Formato nuevo "repo-bajo-la-lupa" (Ep.2 congelado: esto NO lo toca).
import {
  SceneView as RepoLupaSceneView,
  getScene as getRepoLupaScene,
} from "../templates/repo-bajo-la-lupa/SceneView";
import repoLupaTimeline from "../templates/repo-bajo-la-lupa/timeline_example.json";
// Formato nuevo "herramientas-en-accion" (3 herramientas por video; los
// formatos anteriores quedan congelados: esto NO los toca).
import {
  SceneView as HerramientasSceneView,
  getScene as getHerramientasScene,
} from "../templates/herramientas-en-accion/SceneView";
import herramientasTimeline from "../templates/herramientas-en-accion/timeline_example.json";

const FR = (id: string) => getScene(id).durationInFrames;

// Episodio completo: cada escena es un Sequence (fronteras de párrafo,
// relojes locales por escena). El total son 10.400 frames = 346,667 s.
const EP2_FRAMES = 10400;

const Ep2Main: React.FC = () => {
  const seqs = timeline.scenes.map((sc: any, i: number) => {
    const from = Math.round(sc.startSec * 30);
    const next =
      i + 1 < timeline.scenes.length
        ? Math.round(timeline.scenes[i + 1].startSec * 30)
        : EP2_FRAMES;
    return { sc, from, dur: next - from };
  });
  return (
    <AbsoluteFill>
      {seqs.map(({ sc, from, dur }) => (
        <Sequence key={sc.id} from={from} durationInFrames={dur}>
          <SceneView sceneId={sc.id} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="PilotHook"
        component={SceneView}
        defaultProps={{ sceneId: "hook" }}
        durationInFrames={FR("hook")}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="PilotTool"
        component={SceneView}
        defaultProps={{ sceneId: "tool_stirling" }}
        durationInFrames={FR("tool_stirling")}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="PilotClosing"
        component={SceneView}
        defaultProps={{ sceneId: "closing" }}
        durationInFrames={FR("closing")}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Ep2Thumb"
        component={THUMB}
        durationInFrames={90}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="Ep2"
        component={Ep2Main}
        durationInFrames={EP2_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
      {/* ---- Formato repo-bajo-la-lupa: composiciones del ejemplo ---- */}
      <Composition
        id="RepoLupaQueEs"
        component={RepoLupaSceneView}
        defaultProps={{ sceneId: "quees" }}
        durationInFrames={getRepoLupaScene("quees").durationInFrames}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="RepoLupaCreciendo"
        component={RepoLupaSceneView}
        defaultProps={{ sceneId: "creciendo" }}
        durationInFrames={getRepoLupaScene("creciendo").durationInFrames}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="RepoLupaPrueba1"
        component={RepoLupaSceneView}
        defaultProps={{ sceneId: "prueba1" }}
        durationInFrames={getRepoLupaScene("prueba1").durationInFrames}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="RepoLupaVeredicto"
        component={RepoLupaSceneView}
        defaultProps={{ sceneId: "veredicto" }}
        durationInFrames={getRepoLupaScene("veredicto").durationInFrames}
        fps={30}
        width={1920}
        height={1080}
      />
      {/* ---- Formato herramientas-en-accion: composiciones del ejemplo ---- */}
      <Composition
        id="HerramientasHook"
        component={HerramientasSceneView}
        defaultProps={{ sceneId: "hook" }}
        durationInFrames={getHerramientasScene("hook").durationInFrames}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="HerramientasContexto"
        component={HerramientasSceneView}
        defaultProps={{ sceneId: "contexto" }}
        durationInFrames={getHerramientasScene("contexto").durationInFrames}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="HerramientasH1"
        component={HerramientasSceneView}
        defaultProps={{ sceneId: "herramienta1" }}
        durationInFrames={getHerramientasScene("herramienta1").durationInFrames}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="HerramientasH2"
        component={HerramientasSceneView}
        defaultProps={{ sceneId: "herramienta2" }}
        durationInFrames={getHerramientasScene("herramienta2").durationInFrames}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="HerramientasH3"
        component={HerramientasSceneView}
        defaultProps={{ sceneId: "herramienta3" }}
        durationInFrames={getHerramientasScene("herramienta3").durationInFrames}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="HerramientasComparacion"
        component={HerramientasSceneView}
        defaultProps={{ sceneId: "comparacion" }}
        durationInFrames={getHerramientasScene("comparacion").durationInFrames}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="HerramientasCierre"
        component={HerramientasSceneView}
        defaultProps={{ sceneId: "cierre" }}
        durationInFrames={getHerramientasScene("cierre").durationInFrames}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
