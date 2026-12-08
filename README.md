# Kit pizarrón

Kit reutilizable para producir videos explicativos estilo pizarrón con Remotion, React y TypeScript.

Antes de trabajar, lo primero que debe leer un agente es `AGENTS.md`.

El Episodio 2 está congelado en `episodes/ep2/`.

## Los tres formatos del canal

| formato | qué produce | plantilla | prompt maestro |
|---|---|---|---|
| **episodio-repos** | episodio de listas de repos (formato original; Ep. 2 congelado) | `templates/episodio-repos/` | [`docs/PROMPT_MAESTRO_EPISODIO.md`](docs/PROMPT_MAESTRO_EPISODIO.md) |
| **repo-bajo-la-lupa** | un repositorio investigado en profundidad: qué hace, pruebas reales, limitaciones y veredicto | `templates/repo-bajo-la-lupa/` | [`docs/PROMPT_MAESTRO_REPO_BAJO_LA_LUPA.md`](docs/PROMPT_MAESTRO_REPO_BAJO_LA_LUPA.md) |
| **herramientas-en-accion** | tres herramientas por episodio: instalación, prueba real y veredicto honesto | `templates/herramientas-en-accion/` | [`docs/PROMPT_MAESTRO_HERRAMIENTAS_EN_ACCION.md`](docs/PROMPT_MAESTRO_HERRAMIENTAS_EN_ACCION.md) |

Cada prompt maestro define el flujo completo (investigación, selección con
matriz de puntos, pruebas reales, guion, voz, timeline, render con
procedencia y QA). El QA de entrada de cada formato corre con
`scripts/qa_repo_bajo_la_lupa.py` y `scripts/qa_herramientas_en_accion.py`
(el formato original usa `scripts/ep2_qa_ep2.py`).

Los archivos pesados (MP4, WAV y ZIP) quedan fuera de este repositorio, en `respaldo-pesado/`; para distribuirlos en GitHub, usá la sección Releases.
