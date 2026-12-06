# SKILL.md — pizarron

---
name: pizarron
description: Generar episodios del canal Pizarrón (video-repo): un pizarrón de tiza que explica repos libres. Cubre el flujo completo — alinear guion y voz, generar el timeline con zonas, render por escenas con manifest de procedencia, montaje y QA por píxeles. Úsala para crear o reparar un episodio.
version: 1
---

# Pizarrón — episodios de repos en un pizarrón

## Qué es esto

Motor propio sobre Remotion: 15 escenas (hook / regla / 10 herramientas /
verdad / menciones / cierre), tiza LXGW WenKai sobre tablero, todo disparado
por la palabra hablada. El episodio de referencia es `episodes/ep2/`.

## Reglas no negociables (el resumen; el detalle en docs/)

1. El render falla visiblemente o no cuenta: `ep2_render_segs.sh` + prueba
   negativa en cada sesión (docs/LECCIONES.md L1).
2. Ningún montaje sin manifest: SHA-256 de src + timeline + assets por escena
   (L2).
3. El rectángulo se deriva de la tinta medida en el navegador (centerInk,
   PAD_V=16, roughness 1,0). Sin constantes de offset vertical (L4).
4. QA sin exenciones, medido en el momento asentado (fin de tecleo + 0,5 s)
   (L5, docs/QC.md).
5. Una corrección solo se hereda si vive en el generador o el componente;
   regeneración diff 0 contra el aprobado (L6).
6. Nada de CSS transition/animation: useCurrentFrame + interpolate clampeado
   (cubierto también por la skill oficial remotion-markup).
7. El audio se mezcla del WAV seco; nunca decodificar un MP4 como fuente (L8).
8. Respaldo por sesión (zip + WAV seco + script_words + guiones) antes de
   tocar nada (L7).

## Flujo de un episodio (síntesis)

Las fases completas con comandos: docs/PROMPT_MAESTRO_EPISODIO.md.

0. Respalda (zip sin node_modules ni out/).
1. Alinea voz y guion: `align_words.py` → `match_script.py` (≥90 %) →
   `script_words.json`.
2. Genera el timeline (el generador asigna ZONAS; la tinta la mide el
   componente). Auditoría interna 0 fallos.
3. `npx tsc --noEmit` (0 errores) + 15 stills de humo + prueba negativa.
4. Render por tandas (<8 min) con manifest; montaje con mux + capítulos.
5. QA en 3 tandas (0 fallos) + medición de centrado (exit 0) + recortes
   de evidencia + informe.

## Umbrales del QA (docs/QC.md)

dif ≤2 px · min ≥12 px · 0 colisiones · 1 línea · OCR de cifras en todos los
beats de estrellas · texto de captura ≥24 px y densidad ≥12 % · ≤6 vivos ·
header ≤ start+0,15 s · legibilidad ≥0,7 s · dwell b4 ≥2 s · huecos >3 s = 0 ·
desfase palabra/audio <100 ms.

## Dónde está cada cosa

- `brands/pizarron/` — paleta, tipografía, animación, voz/música.
- `templates/episodio-repos/` — estructura de 15 escenas, componentes, layout.
- `episodes/ep2/` — el episodio aprobado (timeline, palabras, manifest,
  informe, crops).
- `scripts/` — el motor (ver scripts/README.md).
- `docs/` — LECCIONES, QC, PROMPT_MAESTRO_EPISODIO, ROADMAP, guia_estilo.
- `skills/oficiales/` — skills oficiales de Remotion (markup, captions…).

## Cuándo NO usar esta skill

Para cambios de estilo puntuales lee primero docs/guia_estilo_pizarron.md;
para cualquier bug nuevo: escribe la lección y el control en docs/ antes de
cerrar el fix (CONTRIBUTING.md).
