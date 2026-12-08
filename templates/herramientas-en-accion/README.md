# herramientas-en-accion — Plantilla de video de 3 herramientas probadas

Tercer formato del canal: **herramientas en acción**. Cada episodio toma
**3 herramientas/repositorios**, las instala y las prueba en vivo, y cierra
con un veredicto por herramienta y una comparación final. El público no
necesariamente programa: cada instalación se muestra paso a paso, y cada
prueba muestra entrada → ejecución → salida, resultado esperado vs
observado, y al menos una limitación real. Los formatos anteriores
(`templates/episodio-repos/`, `templates/repo-bajo-la-lupa/`) y el Episodio
2 quedan **congelados**: esta plantilla no los toca (solo importa de ellos,
nunca los modifica).

## Estructura de la plantilla

| archivo | qué es |
|---|---|
| `README.md` | este documento. |
| `types.ts` | modelo de datos del episodio (3 herramientas con instalación, prueba, limitaciones, coste, dificultad y veredicto de 5 valores). |
| `SceneView.tsx` | motor de escenas data-driven: renderiza el timeline con los componentes de tiza del kit (importa de `templates/episodio-repos/`) + `EvidenceCapture` de `repo-bajo-la-lupa` (import compartido) + los propios del formato. |
| `components/` | componentes NUEVOS del formato: `OutcomePreview`, `InstallSteps`, `RealTestCard`, `UseCaseGrid`, `ToolVerdictCard`, `FinalComparisonTable`, `DifficultyBadge`, `CostBadge`. Todos importan `ChalkBox`/`ChalkText`/`ChalkPath`/`centerInk` del kit. |
| `layout/` | reexporta `centerInk` del formato viejo — un solo helper de medición de tinta en todo el kit (L4). |
| `example_episode.json` | episodio de ejemplo con datos ficticios pero realistas (RipCut/USAR, Shotly/PROBAR con API key paga, Deckly/ESPERAR con fallo observado). |
| `timeline_example.json` | timeline generado por `scripts/build_timeline_herramientas.py` (salida de la prueba de humo; se regenera, no se edita a mano — L6). |

El generador vive en `scripts/build_timeline_herramientas.py` (despachado por
`scripts/build_timeline.py` según el campo `format`) y el QA en
`scripts/qa_herramientas_en_accion.py`.

## Las 7 escenas (duración objetivo)

| # | escena | contenido | duración |
|---|---|---|---|
| 1 | hook | los 3 RESULTADOS finales antes de explicar (OutcomePreview antes/después) + promesa + audiencia | 25-40 s |
| 2 | contexto | por qué estas herramientas importan ahora (3 líneas) + audiencia + flujo del episodio | 45-60 s |
| 3 | herramienta 1 | promesa → prueba social (★ con fecha, badges) → qué hace la gente → instalación → demo (esperado/observado) → limitación → veredicto | 210-270 s |
| 4 | herramienta 2 | misma estructura | 210-270 s |
| 5 | herramienta 3 | misma estructura | 210-270 s |
| 6 | comparacion | FinalComparisonTable (herramienta · dificultad · mejor uso · riesgo · veredicto) + "cuál usar según tu caso" | 45-70 s |
| 7 | cierre | recomendación clara + próxima acción + CTA | 25-45 s |

Total objetivo: **12-16 min** (879 s en el ejemplo). Cada herramienta dura
3:30-4:30 (235 s en el ejemplo).

## Beat interno de cada escena de herramienta (tiempos locales)

| t | beat | componente |
|---|---|---|
| 0,05 | header "HERRAMIENTA N — NOMBRE" (★ a la derecha + badge pop a los 11 s) | `SceneHeader` |
| 1,2 | LA PROMESA: qué hace en una frase | `ChalkBox` + texto |
| 8,0 | prueba social: "★ 8.940 · medido el 2026-12-05" + dificultad + coste | `DifficultyBadge`, `CostBadge` |
| 28,0 | QUÉ ESTÁ HACIENDO LA GENTE: 3-5 casos reales | `UseCaseGrid` |
| 64,0 | INSTALACIÓN: 3-5 pasos con comando principal y check ✓/fallo ✗ | `InstallSteps` + captura |
| 128,0 | PRUEBA REAL: entrada → ejecución → salida | `RealTestCard` + captura |
| 146,0 | ESPERADO vs OBSERVADO | textos acentuados |
| 188,0 | LIMITACIÓN (mínimo una, con impacto) | caja roja |
| 206,0 | VEREDICTO (5 valores) | `ToolVerdictCard` |

Los huecos de lectura los cubren sosténes (pulsos de contenido + progress
ticks del kit); el QA controla ≤ 6 grupos vivos y cero huecos > 3 s.

## Modelo de datos (resumen)

Cada herramienta (`types.ts` → `ToolData`) declara: nombre, URL del repo,
URL de docs, estrellas **con fecha de medición obligatoria**, licencia,
lenguaje, qué hace en una frase, 3-5 casos de uso reales, requisitos,
3-5 pasos de instalación (cada uno con etiqueta, comando y resultado
check/fallo), prueba práctica (entrada/ejecución/salida), resultado
esperado, resultado observado, **al menos una limitación**, coste
(`gratis`/`requiere-api`/`freemium`/`pago` + `paidKeyRequired`), dificultad
(`principiante`/`intermedio`/`tecnico`), veredicto (uno de
`USAR`/`PROBAR`/`ESPERAR`/`SOLO TÉCNICOS`/`EVITAR`) y capturas de 5 clases:
repo, docs, instalación/terminal, resultado y fallo.

Reglas de datos que el QA exige:
- exactamente 3 herramientas;
- ninguna se presenta como GRATIS si requiere API key paga;
- toda cifra de estrellas lleva fecha de medición;
- sin OCR verificado de la cifra NO se dibuja el círculo (fallback del kit:
  badge pop 1,3× + subrayado; `starsEllipse` solo con `starsOcrVerified`);
- capturas con densidad ≥ 12 % y tamaño natural declarado.

## Reglas visuales (heredadas, invariables)

- Fondo `#07090D`, paleta semántica del kit, LXGW WenKai, safe area 96 px.
- Máximo 6 elementos vivos por instante; karaoke por palabra intacto.
- Texto en rectángulos medido con `centerInk` (PAD_V 16, roughness 1,0):
  el rectángulo se deriva de la tinta, nunca al revés (L4).
- Ningún trazo toca texto; capturas con texto ≥ 24 px y densidad ≥ 12 %.
- Nada a opacidad 1 en el primer frame; eventos cada 1,5-3 s (L10).
- El veredicto es uno de los 5 valores válidos; el QA lo exige.

## Flujo de un episodio de este formato

Ver `docs/PROMPT_MAESTRO_HERRAMIENTAS_EN_ACCION.md` (matriz de 100 puntos
para elegir las 3 herramientas, investigación, prueba real, guion, WAV
seco, evidencia, timeline, render por tandas con manifest, QA y entrega).
El agente NO asume que una herramienta es recomendable: el veredicto sale
de la prueba, no del README.

## Prueba de humo (sin render completo)

```
npx tsc --noEmit                                          # 0 errores
python3 scripts/build_timeline.py \
  templates/herramientas-en-accion/example_episode.json \
  templates/herramientas-en-accion/timeline_example.json   # auditoría 0 fallos
python3 scripts/qa_herramientas_en_accion.py \
  templates/herramientas-en-accion/example_episode.json \
  templates/herramientas-en-accion/timeline_example.json    # >0 controles, 0 fallos
npx remotion still HerramientasHook out/hook.png           # still por beat
npx remotion still HerramientasH1 out/h1.png --frame=2400   # (frame del beat)
```

Composiciones registradas en `src/Root.tsx`: `HerramientasHook`,
`HerramientasContexto`, `HerramientasH1..H3`, `HerramientasComparacion`,
`HerramientasCierre`.
