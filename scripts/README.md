# scripts/ — El motor

Pipeline de un episodio, en orden. Los nombres conservan el prefijo `ep2_`
del episodio de origen. Desde L11 (docs/LECCIONES.md) **ningún script
contiene rutas absolutas del sandbox**: la raíz se resuelve como `KIT_ROOT`
(env, o la carpeta padre de `scripts/`) y hay overrides de entorno por
entrada (`KIT_WORDS`, `KIT_MANIFEST`, `KIT_OUT`, `KIT_WAV`, …).

| script | qué hace |
|---|---|
| `align_words.py` | Trocea el WAV seco (≤26 s; el ASR admite 0-30 s), transcribe y reparte tiempos de palabra por trozo. Documenta los límites del servicio (deriva de idioma, rate limit). |
| `match_script.py` | Empareja la transcripción ASR con el guion/script_words; % de emparejamiento y desfases. |
| `ep2_build_timeline_v2.py` | Genera el timeline completo desde script_words + los datos del episodio. Solo asigna ZONAS; la tinta la mide el componente. Auditoría de densidad y huecos incluida. |
| `ep2_hash_src.py` | SHA-256 del árbol `src/` (tree), del timeline del episodio y de `public/` (assets). |
| `ep2_render_segs.sh` | Render por escenas con verificación estricta (exit, log, duración ±0,1 s, mtime) y registro en el manifest. Uso: `bash ep2_render_segs.sh ini fin [--reuse "n"]`. |
| `ep2_manifest.py` | Alta y verificación del manifest de procedencia (src + timeline + assets). |
| `ep2_montaje_v6.py` | Montaje: rechaza segmentos sin procedencia; concat filter_complex, mux de la mezcla (aac 192k), capítulos, faststart; verifica duración y fps. |
| `ep2_medir_cajas.py` | Medición de centrado por píxeles de TODAS las cajas (diagramas, bandas, viñetas, cajas con título arriba, terminal, servidor). Exit 0 exigido. |
| `ep2_qa_ep2.py` | QA completo por tandas con el control «v6 tinta centrada» por escena + OCR de beats + todos los controles de docs/QC.md. |
| `ep2_fase5.sh` | Runner: montaje → medición → QA en tandas, con logs. |
| `build_timeline.py` | **Formato repo-bajo-la-lupa**: genera el timeline del nuevo formato desde el `episode.json` de datos (opcional `--words script_words.json`). Auditoría de vivos/huecos incluida; serializa sin claves null (convención del kit). |
| `qa_repo_bajo_la_lupa.py` | QA de entrada del formato nuevo: duración total y por escena, header al corte, veredicto válido, 3 pruebas con evidencia, densidad ≥ 12 %, vivos ≤ 6, huecos, safe area y sin rutas absolutas. |

## Datos de entrada/salida

- Entradas: `upload/` (WAV seco), `episodes/epN/` (guion, capturas),
  `public/assets/repos/` (capturas servidas); el formato nuevo además
  `templates/repo-bajo-la-lupa/example_episode.json` (o el episode.json
  del episodio real).
- Salidas: `out/seg_NN.mp4` (por escena), `download/render_manifest.json`
  (procedencia), `download/ep2_remotion_*.mp4` (final).
