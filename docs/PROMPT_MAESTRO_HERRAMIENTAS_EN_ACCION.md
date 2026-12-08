# PROMPT_MAESTRO_HERRAMIENTAS_EN_ACCION.md — Flujo completo de un video del formato

Motor: Pizarrón (Remotion). Formato: 1920×1080 @30 fps, **3 herramientas
por episodio**, 12-16 min, 7 escenas. Plantilla:
`templates/herramientas-en-accion/`. El agente que produce el episodio
sigue este flujo SIN saltarse validaciones. Episodio de referencia de
humo: `example_episode.json` (datos ficticios).

**Regla editorial máxima:** el agente NO asume que una herramienta es
recomendable. El veredicto sale de la PRUEBA REAL y puede ser negativo
(ESPERAR / EVITAR). Un episodio donde una herramienta falla delante del
espectador y el veredicto lo dice con honestidad es un buen episodio del
canal. El público no necesariamente programa: toda instalación se muestra
paso a paso y toda prueba muestra entrada → ejecución → salida.

## Entrada

1. **Tema o video de referencia** (p. ej. "edición de video desde la
   terminal", o un link de un video en inglés que cubre herramientas
   similares). Nada más: el formato empieza por investigar.

## Fase 1 — Investigar el mercado

- Buscar herramientas/repos que resuelvan el tema: GitHub (topics,
  trending, awesome-lists), HN/Reddit/lobste.rs, newsletters de tooling,
  y los "stacks" que menciona la gente en hilos reales.
- Para cada candidata: qué hace (una frase), requisitos, cómo se instala,
   si hay resultado visible en menos de 60 s, y si un no-programador
   podría seguirla con la instalación paso a paso.

## Fase 2 — Seleccionar 10-15 candidatas

- Lista corta de 10-15 herramientas candidatas con: repo, docs,
  estrellas + fecha, licencia, lenguaje, coste/API, dificultad.
- Descartar temprano: las que exigen hardware raro, las muertas (sin
  commits en 12 meses) y las que ya cubrió el canal.

## Fase 3 — Matriz de 100 puntos (¿vale episodio la lista?)

Puntuar cada candidata y ordenar; **< 55 puntos ⇒ NO entra al episodio**.

| criterio | puntos máx | cómo se mide |
|---|---|---|
| resultado visible en pantalla | 25 | la demo produce algo que se VE en 60 s (archivo generado, captura, output) |
| utilidad real | 20 | resuelve un dolor reconocible sin jerga; la gente ya lo hace a mano peor |
| instalación viable | 15 | 3-5 pasos que un no-programador sigue; sin compilar nada raro |
| tendencia/novedad | 15 | estrellas 7/30 d, menciones recientes, releases activas |
| baja cobertura en español | 10 | pocos o ningún video reciente en YouTube en español |
| salud del proyecto | 10 | commits 14 d, issues atendidos, licencia clara, maintainer activo |
| historia/tensión | 5 | algo que contar: fallo probable, expectativa vs realidad, giro |

Elegir las 3 herramientas buscando **variedad de veredicto** (no 3 USAR):
el episodio gana si hay al menos una con tensión (un fallo observado, un
coste escondido, un ESPERAR justificado).

## Fase 4 — Probarlas (o declarar que no se pudo)

- Instalar y ejecutar la prueba de cada una en el sandbox: input →
  comando → salida. Registrar **resultado esperado vs resultado
  observado** y **al menos una limitación real** por herramienta.
- Si una NO se pudo probar (red, hardware, API key que no se va a pagar),
  declararlo en el guion con esas palabras: "no la pude probar porque…".
  Prohibido presentar como "probado" lo que no se probó.
- Si la prueba falla, el episodio lo MUESTRA: el fallo es contenido.

## Fase 5 — Escribir el guion y esperar aprobación

- Redactar el guion de las 7 escenas (hook con los 3 resultados primero,
  contexto, 3 herramientas con su beat interno, comparación, cierre) con
  los datos medidos. Sin inventar cifras: cada número viene de la fase 1-4.
- **PARAR y esperar la aprobación del usuario antes de producir nada.**

## Fase 6 — Voz

- Recibir el **WAV seco** de la narración grabado por el usuario (nunca
  partir de un MP4 — L8).
- `python3 scripts/align_words.py narracion.wav asr.json` (límites del
  servicio: trozos ≤ 26 s, pausas, reintento con lead-in — L9).
- `python3 scripts/match_script.py asr.json guion_voz.txt` → meta ≥ 90 %.
- Normalizar a `episodes/<slug>/script_words.json`.

## Fase 7 — Timeline

- Armar `episodes/<slug>/episode.json` (modelo:
  `templates/herramientas-en-accion/types.ts`).
- `python3 scripts/build_timeline.py episode.json timeline.json
  --words script_words.json` — el generador solo asigna ZONAS; la tinta
  la mide el componente (L4). El timeline queda `audioAnchored: true`.
- Auditoría interna (vivos ≤ 6, huecos ≤ 3 s) debe dar 0 fallos.

## Fase 8 — Evidencia

- Capturas por herramienta: repo, docs, instalación/terminal, resultado
  y fallo/limitación (las 5 clases del modelo; mínimo instalación +
  resultado). Texto ≥ 24 px legible y densidad ≥ 12 % medidas con el
  método del kit ANTES de montar.
- Cifra de estrellas: recorte del bloque de GitHub y **OCR con
  tesseract**: si no lee la cifra, NO se elipsea (badge 1,3× + subrayado).
  Registrar `starsMeasuredAt` (fecha) junto a la cifra.
- Guardar en `public/assets/repos/<slug>/` con tamaño natural declarado.

## Fase 9 — Verificación sin render

- `npx tsc --noEmit` → 0 errores.
- Prueba de humo: stills por beat (`Herramientas*` en Root) — hook,
  instalación H1, demo H1, comparación, veredicto.
- Prueba negativa del script de render (L1).

## Fase 10 — Render con procedencia

- Por tandas < 8 min (`ep2_render_segs.sh` adaptado al composition id),
  CRF 20, h264, concurrency 2. Cada segmento: exit 0, log limpio,
  duración ±0,1 s, mtime posterior, entrada en el manifest con **hash de
  src, templates, brands, public (assets), guion (script_words), audio
  (WAV) y datos del episodio**.
- Montaje solo si el manifest check da OK.

## Fase 11 — QA y cierre

- `python3 scripts/qa_herramientas_en_accion.py episode.json
  timeline.json` → 0 fallos (3 herramientas, veredictos, limitaciones,
  costes vs API key, fechas de estrellas, círculo solo con OCR, capturas,
  vivos, duración 12-16 min, audio anclado).
- QA de píxeles del kit (medición de cajas, OCR de estrellas, densidad).
- Recortes de evidencia, informe del episodio, zip del proyecto.

## Fase 12 — Entrega

- MP4 final, informe, timeline y manifest del episodio.

## Estructura de las 7 escenas (duración objetivo)

| # | escena | contenido | duración |
|---|---|---|---|
| 1 | hook | los 3 resultados finales ANTES de explicar + promesa + audiencia | 25-40 s |
| 2 | contexto | por qué importan ahora (3 líneas) + audiencia + flujo | 45-60 s |
| 3 | herramienta 1 | promesa, prueba social, qué hace la gente, instalación, demo, limitación, veredicto | 210-270 s |
| 4 | herramienta 2 | misma estructura | 210-270 s |
| 5 | herramienta 3 | misma estructura | 210-270 s |
| 6 | comparación | tabla: cuál usar según tu caso, dificultad, mejor uso, riesgo | 45-70 s |
| 7 | cierre | recomendación clara + próxima acción | 25-45 s |

## Reglas que se mantienen EXACTAS (no negociables)

- Fondo `#07090D`, paleta semántica, LXGW WenKai, safe area 96 px.
- Máx 6 elementos vivos; karaoke intacto; eventos cada 1,5-3 s.
- Rect derivado de la tinta con centerInk (PAD_V 16); ningún trazo toca texto.
- Capturas: texto ≥ 24 px, densidad ≥ 12 %; sin cifra de OCR no hay círculo.
- Nada a opacidad 1 en el primer frame (L10: useCurrentFrame + interpolate).
- Manifest con hash de src, templates, brands, public, guion, audio y datos.
- El Ep.2 y los formatos viejos quedan congelados: no tocar `episodes/ep2/`,
  no re-renderizar, no modificar sus manifests ni sus plantillas.
