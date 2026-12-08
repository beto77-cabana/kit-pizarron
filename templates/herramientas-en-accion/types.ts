// Modelo de datos del formato "herramientas-en-accion" (3 herramientas por
// video, con demostración práctica, instalación y veredicto). El episodio es
// un JSON plano (example_episode.json) que el generador
// (scripts/build_timeline_herramientas.py, despachado por build_timeline.py)
// convierte en el timeline data-driven que consume SceneView.tsx. Nada aquí
// conoce tiempos: SOLO contenido.

// ---- dificultad de adopción (público no programador incluido) ----
export type Difficulty = "principiante" | "intermedio" | "tecnico";

// ---- coste ----
export type CostKind = "gratis" | "requiere-api" | "freemium" | "pago";

export interface CostInfo {
  kind: CostKind;
  /** true si hace falta una API key PAGA para el caso de uso principal.
   *  Si es true, kind NO puede ser "gratis" (control del QA). */
  paidKeyRequired: boolean;
  notes?: string; // "plan gratis con marca de agua" (una línea)
}

// ---- veredicto (5 valores del formato) ----
export const VERDICTS = [
  "USAR",
  "PROBAR",
  "ESPERAR",
  "SOLO TÉCNICOS",
  "EVITAR",
] as const;
export type ToolVerdict = (typeof VERDICTS)[number];

// ---- capturas de evidencia ----
export interface EvidenceRef {
  /** captura servida por public/assets/repos/<slug>/… (ruta relativa) */
  asset: string;
  naturalW: number; // tamaño natural del PNG
  naturalH: number;
  /** densidad medida del PNG (QA: >= 12 %). Se calcula en la investigación. */
  densityPct: number;
}

/** Las 5 clases de captura que soporta el formato. Instal y result son las
 *  obligatorias del guion; repo/docs/failure se montan si hay material. */
export interface ToolCaptures {
  repo?: EvidenceRef; // captura del repo (GitHub)
  docs?: EvidenceRef; // captura de la documentación
  install?: EvidenceRef; // instalación o terminal
  result?: EvidenceRef; // captura del resultado de la prueba
  failure?: EvidenceRef; // captura del fallo o limitación
}

// ---- instalación ----
export interface InstallStep {
  label: string; // "instalá con cargo" (una línea)
  command?: string; // comando principal del paso (mono)
  /** resultado del paso: check verde o fallo rojo */
  outcome: "check" | "fallo";
}

// ---- prueba real ----
export interface RealTestSpec {
  input: string; // qué entra a la prueba (una línea)
  command: string; // ejecución (comando mono)
  output: string; // salida observable (una línea)
}

// ---- limitación ----
export interface ToolLimitation {
  what: string; // qué no hace bien (una línea)
  impact: string; // impacto práctico (una línea)
  severity: "leve" | "media" | "grave";
}

// ---- una herramienta del episodio ----
export interface ToolData {
  name: string; // "RipCut" (cartel)
  repoUrl: string; // https://github.com/…
  docsUrl: string; // documentación oficial
  stars: number; // estrellas ACTUALES (cifra única, con fecha abajo)
  starsMeasuredAt: string; // fecha de medición "2026-12-05" (obligatoria)
  /** true SOLO si el OCR leyó la cifra en el recorte del repo (regla de
   *  estrellas del kit: sin OCR no se dibuja el círculo, va badge). */
  starsOcrVerified?: boolean;
  /** posición del círculo de estrellas (coords de escena). El generador
   *  SOLO lo emite si starsOcrVerified es true; el QA lo controla. */
  starsEllipse?: { cx: number; cy: number; r: number };
  license: string; // "MIT"
  language: string; // "Rust"
  oneLiner: string; // qué hace, en una frase
  whatPeopleDo: string[]; // 3-5 casos de uso reales (una línea cada uno)
  requirements: string; // requisitos para empezar (una línea)
  installSteps: InstallStep[]; // 3-5 pasos
  realTest: RealTestSpec; // prueba práctica: input → ejecución → output
  expectedResult: string; // resultado esperado (una línea)
  observedResult: string; // resultado observado en la prueba (una línea)
  limitations: ToolLimitation[]; // mínimo 1 (control del QA)
  cost: CostInfo;
  difficulty: Difficulty;
  verdict: ToolVerdict;
  /** para quién sirve esta herramienta (línea del veredicto) */
  forWhom: string;
  captures: ToolCaptures;
}

// ---- comparación final (escena 6) ----
export interface ComparisonCell {
  bestUse: string; // mejor uso (una línea)
  risk: string; // riesgo principal (una línea)
}

// ---- cierre (escena 7) ----
export interface ClosingInfo {
  recommendation: string; // recomendación clara (una línea)
  nextAction: string; // próxima acción concreta (una línea)
}

// ---- episodio completo ----
export type SceneKind =
  | "hook"
  | "contexto"
  | "herramienta1"
  | "herramienta2"
  | "herramienta3"
  | "comparacion"
  | "cierre";

export interface HerramientasEpisodeData {
  format: "herramientas-en-accion";
  version: 1;
  episodeTitle: string; // título del video (miniatura)
  /** promesa central del episodio (qué se lleva el espectador) */
  centralPromise: string;
  /** audiencia objetivo (se muestra en contexto y cierre) */
  targetAudience: string;
  /** 3 líneas de contexto: por qué estas herramientas importan ahora */
  contextLines: [string, string, string];
  tools: [ToolData, ToolData, ToolData]; // exactamente 3 (control del QA)
  /** fila de comparación por herramienta (mismo orden que tools) */
  comparison: [ComparisonCell, ComparisonCell, ComparisonCell];
  closing: ClosingInfo;
  /** campos de identidad del render (los llena el pipeline) */
  render?: {
    fps?: number;
    narratorWav?: string; // WAV seco de la narración
    wordsFile?: string; // script_words.json del episodio
  };
}
