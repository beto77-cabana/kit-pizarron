// Modelo de datos del formato "repo-bajo-la-lupa" (un repo por video).
// El episodio es un JSON plano (example_episode.json) que el generador
// (build_timeline.py) convierte en el mismo timeline data-driven que
// consume SceneView.tsx. Nada aquí conoce tiempos: SOLO contenido.

// ---- identidad del repo bajo análisis ----
export interface RepoIdentity {
  name: string; // "fastify/fastify" (slug GitHub)
  displayName: string; // "Fastify" (cartel)
  author: string; // autor/org principal
  license: string; // "MIT"
  language: string; // "TypeScript"
  stars: number; // estrellas ACTUALES al momento de la investigación
  url: string; // https://github.com/…
  tagline: string; // descripción de una línea (la del About, traducida)
}

// ---- crecimiento (escena "por qué está creciendo") ----
export interface GrowthSignal {
  starsNow: number;
  stars7d?: number; // +/- N en 7 días (si se puede medir)
  stars30d?: number; // +/- N en 30 días (si se puede medir)
  commitsLast14d?: number;
  lastRelease?: string; // "v5.2.1 · hace 9 días"
  openIssues?: number;
  contributors?: number;
  communityNotes: string[]; // señales cualitativas (2-3 viñetas)
}

// ---- pruebas reales (3 escenas) ----
export type TestDifficulty = "simple" | "exigente" | "limite";

export interface TestEvidence {
  /** captura servida por public/assets/repos/<slug>/… (ruta relativa) */
  asset: string;
  naturalW: number; // tamaño natural del PNG
  naturalH: number;
  /** densidad medida del PNG (QA: >= 12 %). Se calcula en la investigación. */
  densityPct: number;
}

export interface RealTest {
  id: "test1" | "test2" | "test3";
  difficulty: TestDifficulty;
  useCase: string; // qué pruebo (una línea)
  command?: string; // comando tecleado en el terminal (si hay)
  steps: string[]; // 3 pasos máximo (viñetas del diagrama)
  outcome: string; // resultado visible (una línea, cifra si se puede)
  evidence: TestEvidence; // captura con texto >= 24 px
}

// ---- limitaciones ----
export interface Limitation {
  what: string; // qué no hace bien (una línea)
  impact: string; // el impacto en la práctica (una línea)
  severity: "leve" | "media" | "grave";
}

// ---- veredicto ----
export const VERDICTS = [
  "PROBAR",
  "ESPERAR",
  "SOLO_TÉCNICOS",
  "NO RECOMENDADO",
] as const;
export type Verdict = (typeof VERDICTS)[number];

export interface FinalVerdict {
  label: Verdict;
  forWhom: string; // para quién sirve (una línea)
  nextStep: string; // próximo paso concreto (una línea)
}

// ---- episodio completo ----
export type SceneKind =
  | "hook"
  | "quees"
  | "creciendo"
  | "prueba1"
  | "prueba2"
  | "prueba3"
  | "limitaciones"
  | "veredicto";

export interface RepoEpisodeData {
  format: "repo-bajo-la-lupa";
  version: 1;
  episodeTitle: string; // título del video (miniatura)
  /** frase de dolor o resultado sorprendente del hook */
  hookPain: string;
  /** promesa del video (lo que se lleva el espectador) */
  hookPromise: string;
  /** explicación simple de qué es (2-3 frases en una) */
  whatItIs: string;
  /** el problema que resuelve (una línea) */
  problemSolved: string;
  /** cómo se hacía antes, en una línea ("antes: …") */
  manualWay: string;
  repo: RepoIdentity;
  growth: GrowthSignal;
  tests: [RealTest, RealTest, RealTest];
  limitations: Limitation[]; // 3-4 máximo
  verdict: FinalVerdict;
  /** campos de identidad del render (los llena el pipeline) */
  render?: {
    fps?: number;
    narratorWav?: string; // WAV seco de la narración
    wordsFile?: string; // script_words.json del episodio
  };
}
