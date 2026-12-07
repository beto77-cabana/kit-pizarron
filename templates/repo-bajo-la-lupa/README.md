# repo-bajo-la-lupa — Plantilla de video de UN repositorio emergente

Formato nuevo del canal: un radar en español de repositorios emergentes.
Cada video analiza **un solo repo** — qué hace, por qué está creciendo, qué
problema resuelve, **tres pruebas reales**, limitaciones y **veredicto
honesto** (que puede ser negativo). El formato viejo
(`templates/episodio-repos/`, lista de repos conocidos) y el Episodio 2
quedan **congelados**: esta plantilla no los toca ni los re-renderiza.

## Estructura de la plantilla

| archivo | qué es |
|---|---|
| `README.md` | este documento. |
| `types.ts` | modelo de datos del episodio (identidad del repo, crecimiento, pruebas, limitaciones, veredicto). |
| `SceneView.tsx` | motor de escenas data-driven: renderiza el timeline con los componentes de tiza del kit (importa de `templates/episodio-repos/`, no duplica) + los propios del formato. |
| `components/` | componentes NUEVOS del formato: `GrowthCard`, `TestCard`, `LimitationCard`, `VerdictCard`, `RepoIdentityCard`, `EvidenceCapture`. Todos importan `ChalkBox`/`ChalkText`/`ChalkPath`/`centerInk` del formato viejo. |
| `layout/` | reexporta `centerInk` del formato viejo — un solo helper de medición de tinta en todo el kit (L4). |
| `example_episode.json` | episodio de ejemplo con datos ficticios pero realistas (repo `faku70/docly`, veredicto PROBAR). |
| `timeline_example.json` | timeline generado por `scripts/build_timeline.py` desde el ejemplo (salida de la prueba de humo; se regenera, no se edita a mano — L6). |

El generador vive en `scripts/build_timeline.py` (equivalente de
`ep2_build_timeline_v2.py` para este formato) y el QA en
`scripts/qa_repo_bajo_la_lupa.py`.

## Las 8 escenas (duración objetivo)

| # | escena | contenido | duración |
|---|---|---|---|
| 1 | hook | dolor o resultado sorprendente, nombre del repo, promesa | 20-30 s |
| 2 | quees | explicación simple, problema que resuelve, comparación con la forma manual | 45-60 s |
| 3 | creciendo | estrellas actuales, crecimiento 7/30 días, commits/releases, señales de comunidad | 45-60 s |
| 4 | prueba1 | caso de uso sencillo, terminal + captura, resultado visible | 60-90 s |
| 5 | prueba2 | caso más exigente | 60-90 s |
| 6 | prueba3 | caso límite o de usuario común | 60-90 s |
| 7 | limitaciones | qué no hace bien, requisitos, riesgos, cuándo NO conviene | 60-75 s |
| 8 | veredicto | PROBAR / ESPERAR / SOLO TÉCNICOS / NO RECOMENDADO + para quién + próximo paso | 30-45 s |

Total objetivo: 7-8 minutos (444 s en el ejemplo).

## Reglas visuales (heredadas, invariables)

- Fondo `#07090D`, paleta semántica del kit, LXGW WenKai, safe area 96 px.
- Máximo 6 elementos vivos por instante; karaoke por palabra intacto.
- Texto en rectángulos medido con `centerInk` (PAD_V 16, roughness 1,0):
  el rectángulo se deriva de la tinta, nunca al revés (L4).
- Ningún trazo toca texto; capturas con texto ≥ 24 px y densidad ≥ 12 %.
- Nada a opacidad 1 en el primer frame; eventos cada 1,5-3 s.
- El veredicto es uno de los 4 valores válidos; el QA lo exige.

## Flujo de un episodio de este formato

Ver `docs/PROMPT_MAESTRO_REPO_BAJO_LA_LUPA.md` (matriz de 100 puntos para
decidir si el repo vale video, investigación, guion, WAV seco, evidencia,
timeline, render por tandas con manifest, QA y entrega). El agente NO
asume que el repo es recomendable: el veredicto sale de las pruebas.

## Prueba de humo (sin render completo)

```
npx tsc --noEmit                                          # 0 errores
python3 scripts/build_timeline.py \
  templates/repo-bajo-la-lupa/example_episode.json \
  templates/repo-bajo-la-lupa/timeline_example.json       # auditoría 0 fallos
python3 scripts/qa_repo_bajo_la_lupa.py \
  templates/repo-bajo-la-lupa/example_episode.json \
  templates/repo-bajo-la-lupa/timeline_example.json        # >0 controles, 0 fallos
npx remotion still RepoLupaQueEs out/still_prueba.png     # still de una escena
```
