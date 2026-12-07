# ROADMAP.md

## No migrar (decisiones tomadas)

- **HyperFrames: no.** El motor está verificado con Remotion 4.0.548 y
  renderizado por escenas con procedencia; una migración reabriría el
  calvario de caches y renders silenciosos (LECCIONES L1) sin ganancia medible.
- **Remotion Elements: todavía no.** El empaquetado como Elements no aporta
  nada al pipeline actual (el QA por píxeles y el manifest son nuestros);
  reevaluar solo si hay un caso de edición en Studio.

## Formato nuevo "repo-bajo-la-lupa" (en marcha)

Plantilla creada (`templates/repo-bajo-la-lupa/`) con su generador
(`scripts/build_timeline.py`), QA propio
(`scripts/qa_repo_bajo_la_lupa.py`) y flujo completo
(`docs/PROMPT_MAESTRO_REPO_BAJO_LA_LUPA.md`). Tareas futuras del formato:

- **Primer episodio real**: elegir un repo con la matriz de 100 puntos
  (≥ 55), ejecutar las 3 pruebas reales y producir el episodio completo
  (WAV, evidencia, timeline, render por tandas con manifest propio).
- **Render por escenas del formato nuevo**: adaptar `ep2_render_segs.sh`
  a las composiciones `RepoLupa*` (hoy las composiciones por escena están
  en Root.tsx; falta el runner con verificación estricta y manifest del
  episodio — hash de src, templates, brands, public y episode.json).
- **Manifest propio del episodio**: `render_manifest_repo_bajo_la_lupa.json`
  con los 5 hashes; el QA ya lo verifica si existe.
- **Capturas del episodio de ejemplo**: los assets de `docly` son rutas
  declaradas (no existen aún — el ejemplo no renderiza tarjetas de
  evidencia; los stills de humo usan las escenas sin captura).
- **QA de píxeles por escena del nuevo formato**: adaptar
  `ep2_medir_cajas.py` + `ep2_qa_ep2.py` al timeline del nuevo formato
  cuando haya un episodio real renderizado.
- **Composición completa** (`RepoLupa` full): hoy hay 4 composiciones por
  escena en Root; falta la del episodio entero (cuando exista un episodio
  real con su startSec/endSec).
- **Sosténes sintéticos**: el generador inyecta latidos de progress cuando
  no hay script_words; con el alineado real, reemplazarlos por triggers de
  palabra (regla del kit: sosténes por huecos > 3 s).

## Mejoras de CONTENIDO pendientes (no de motor, formato viejo)

- Capturas de producto pendientes: **Firefly III**, **Vaultwarden** y
  **Nextcloud** (las actuales cumplen densidad ≥12 % pero hay versiones
  mejores de sus UI). Sustituir el PNG, re-renderizar ESA escena con el
  script de procedencia y re-medir; el hash de assets del manifest cambia y
  el QA lo exige (regeneración del segmento, no del episodio).

## Motor (deseables, sin urgencia)

- ~~Parametrizar las rutas absolutas de los scripts del motor~~ **hecho**
  (LECCIONES L11: KIT_ROOT derivado del script + overrides de entorno;
  verificar con el QA nuevo en cada corrida).
- `align_words.py`: alineación fina por energía dentro del trozo para bajar
  el error de la primera pasada de ±1-3 s a <0,5 s.
- OCR de los beats con verificación de número esperado (hoy solo "hay cifra").
