# PROMPT_MAESTRO_REPO_BAJO_LA_LUPA.md — Flujo completo de un video del formato

Motor: Pizarrón (Remotion). Formato: 1920×1080 @30 fps, **un repo por
video**, 7-9 min, 8 escenas. Plantilla:
`templates/repo-bajo-la-lupa/`. El agente que produce el episodio sigue
este flujo SIN saltarse validaciones. Episodio de referencia de humo:
`example_episode.json` (datos ficticios).

**Regla editorial máxima:** el agente NO asume que el repo es recomendable.
El veredicto sale de las pruebas y puede ser negativo (ESPERAR / NO
RECOMENDADO). Un video con veredicto negativo bien fundado es un video
bueno del canal.

## Entrada

1. **URL del repo** (GitHub). Nada más: el formato empieza por investigar.

## Fase 1 — Investigar el repo

- Leer el README, el About, el CHANGELOG y las últimas 2 releases.
- Identificar: qué hace, problema que resuelve, requisitos técnicos,
  licencia, lenguaje, autor/org.
- Medir: estrellas actuales, si se puede crecimiento de 7/30 días
  (star-history o conteos de APIs de terceros), commits de los últimos
  14 días, última release, issues abiertos, contribuidores.
- Señales de comunidad: Discord/Matrix activo, artículos de terceros,
  aparición en newsletters, PRs de externos fusionados esta semana.

## Fase 2 — Cobertura en YouTube en español

- Buscar en YouTube: nombre del repo + palabras en español. Registrar
  cuántos videos hay, cuántos en español, su antigüedad y sus vistas.
- La ventana del formato: poca o nula cobertura en español con el repo
  ya creciendo (el "radar" se agota rápido si hay 5 videos de hace 3 meses).

## Fase 3 — Matriz de 100 puntos (¿vale video?)

Puntuar y sumar; **< 55 puntos ⇒ NO hacer el video** (reportar y parar).

| criterio | puntos máx | cómo se mide |
|---|---|---|
| crecimiento reciente (estrellas 7/30 d) | 25 | +620 en 7 d ≈ 22; sin datos medibles ≈ 0 |
| actividad de mantenimiento (commits 14 d, releases) | 20 | releases recientes y commits constantes |
| poca cobertura en español en YouTube | 20 | 0 videos ≈ 20; 3+ videos recientes ≈ 0 |
| problema real y explicable en 60 s | 15 | dolor reconocible sin jerga |
| yo puedo ejecutar las 3 pruebas reales | 15 | sandbox disponible, requisitos claros |
| señales de comunidad | 5 | Discord activo, artículos de terceros |

## Fase 4 — Proponer guion y esperar aprobación

- Redactar el guion de las 8 escenas (ver estructura abajo) con los datos
  medidos. Sin inventar cifras: cada número del guion viene de la fase 1.
- **PARAR y esperar la aprobación del usuario antes de producir nada.**

## Fase 5 — Voz

- Grabar o pedir el **WAV seco** de la narración (nunca partir de un MP4).
- `python3 scripts/align_words.py narracion.wav asr.json` (límites del
  servicio: trozos ≤ 26 s, pausas, reintento con lead-in — LECCIONES L9).
- `python3 scripts/match_script.py asr.json guion_voz.txt` → meta ≥ 90 %.
- Normalizar a `episodes/<slug>/script_words.json`.

## Fase 6 — Evidencia

- Capturas por prueba: terminal y/o resultado, con texto ≥ 24 px legible y
  densidad ≥ 12 % (medir con el método del kit antes de montar).
- Captura del bloque de estrellas de GitHub (para GrowthCard):
  OCR-verificada — si tesseract no lee la cifra, no se elipsea.
- Guardar en `public/assets/repos/<slug>/` con tamaño natural declarado.

## Fase 7 — Timeline

- Armar `episodes/<slug>/episode.json` (modelo: `templates/repo-bajo-la-lupa/types.ts`).
- `python3 scripts/build_timeline.py episode.json timeline.json --words script_words.json`
  — el generador solo asigna ZONAS; la tinta la mide el componente (L4).
- Auditoría interna (vivos ≤ 6, huecos ≤ 3 s) debe dar 0 fallos.

## Fase 8 — Verificación sin render

- `npx tsc --noEmit` → 0 errores.
- Prueba de humo: 1 still por escena (`RepoLupa*` en Root) → 8/8.
- Prueba negativa del script de render (L1).

## Fase 9 — Render con procedencia

- Por tandas < 8 min (`ep2_render_segs.sh` adaptado al composition id del
  episodio), CRF 20, h264, concurrency 2. Cada segmento: exit 0, log
  limpio, duración ±0,1 s, mtime posterior, entrada en el manifest con
  **hash de src, templates, brands, public y datos del episodio**.
- Montaje solo si el manifest check da OK.

## Fase 10 — QA y cierre

- `python3 scripts/qa_repo_bajo_la_lupa.py episode.json timeline.json` → 0 fallos.
- QA de píxeles del kit (medición de cajas, OCR de estrellas, densidad).
- Recortes de evidencia, informe del episodio, zip del proyecto.

## Fase 11 — Entrega

- MP4 final, informe, timeline y manifest del episodio.

## Estructura de las 8 escenas (duración objetivo)

| # | escena | contenido | duración |
|---|---|---|---|
| 1 | hook | dolor o resultado sorprendente, nombre del repo, promesa | 20-30 s |
| 2 | qué es | explicación simple, problema, comparación con la forma manual | 45-60 s |
| 3 | por qué está creciendo | estrellas, 7/30 d, commits/releases, comunidad | 45-60 s |
| 4 | prueba real 1 | caso sencillo, terminal/captura, resultado visible | 60-90 s |
| 5 | prueba real 2 | caso más exigente | 60-90 s |
| 6 | prueba real 3 | caso límite o de usuario común | 60-90 s |
| 7 | limitaciones | qué no hace bien, requisitos, riesgos, cuándo NO | 60-75 s |
| 8 | veredicto | PROBAR/ESPERAR/SOLO TÉCNICOS/NO RECOMENDADO + para quién + paso | 30-45 s |

## Reglas que se mantienen EXACTAS (no negociables)

- Fondo #07090D, paleta semántica, LXGW WenKai, safe area 96 px.
- Máx 6 elementos vivos; karaoke intacto; eventos cada 1,5-3 s.
- Rect derivado de la tinta con centerInk (PAD_V 16); ningún trazo toca texto.
- Capturas: texto ≥ 24 px, densidad ≥ 12 %; sin cifra de OCR no hay elipse.
- Nada a opacidad 1 en el primer frame (L10: useCurrentFrame + interpolate).
- Manifest con hash de src, templates, brands, public y datos del episodio.
- El Ep.2 y el formato viejo quedan congelados: no tocar `episodes/ep2/`,
  no re-renderizar, no modificar sus manifests.
