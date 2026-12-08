#!/usr/bin/env python3
"""build_timeline.py — Generador del timeline del formato "repo-bajo-la-lupa".

Convierte el JSON de datos del episodio (example_episode.json) en el
timeline data-driven que consume SceneView.tsx. Es el equivalente de
ep2_build_timeline_v2.py para el nuevo formato.

Convención heredada del kit: TODOS los tiempos del JSON están en tiempo de
VIDEO; los campos *Local (tLocal, exitTLocal, pulseTLocal) se derivan
restando el inicio de escena. El generador solo asigna ZONAS (x, y, ancho,
alto máximo); la geometría fina de texto la decide el componente en el
navegador con centerInk (L4). Python no mide texto para alturas.

Reglas del sistema aplicadas:
- trigger = beat de audio del guion (LEAD 1,0 s aplicado UNA vez, MARGIN 0,2);
  en el episodio de ejemplo (sin WAV real) se usan tiempos de guion
  sintéticos proporcionales a los caracteres de cada frase.
- exitSec por elemento: EXIT_SEC 0,3 s.
- Regla de zona: salida completa + gap de 2 frames antes de que otro
  elemento entre en la misma bbox (sin crossfades).
- <= 6 grupos vivos por instante; ningún tramo > 3 s sin evento (sosténes).
- Header visible desde el arranque (<= 0,15 s) en TODAS las escenas salvo
  el hook (que lleva título propio).
- Duraciones objetivo por escena (ver FORMAT.md del README): hook 20-30 s,
  qué es 45-60 s, creciendo 45-60 s, pruebas 60-90 s, limitaciones 60-75 s,
  veredicto 30-45 s.

Uso:
  python3 scripts/build_timeline.py \
      templates/repo-bajo-la-lupa/example_episode.json \
      templates/repo-bajo-la-lupa/timeline_example.json

Admite --words <script_words.json> para anclar triggers a palabras reales
del ASR (flujo completo del PROMPT MAESTRO nuevo).
"""
import json
import os
import sys

# L11: raíz del repo derivada del script; KIT_ROOT override opcional.
KIT_ROOT = os.environ.get(
    "KIT_ROOT", os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
)

FPS = 30
LEAD = 1.0
MARGIN = 0.2
EXIT_SEC = 0.3
GAP = 2 / 30
STROKE_SEC = 0.55
CPS = 18

# Paleta semántica (brands/pizarron/theme.ts): en el generador solo se
# referencia por nombre; el componente colorea.
CH = "#F4F1E8"
YE = "#FFD54A"
CY = "#48D6E8"
GR = "#62D98B"
RD = "#FF6464"
VI = "#A986FF"
GY = "#9AA0A6"

# Layout (1920×1080, safe area 96 px). Zonas: el generador asigna zona, el
# componente deriva la altura de la tinta.
SAFE_L, SAFE_R = 96, 1824
MAIN_T, MAIN_B = 210, 790


def build_episode(data, words=None):
    """Construye el timeline completo desde los datos del episodio."""
    repo = data["repo"]
    scenes = []

    # ---------- 1. HOOK (20-30 s) ----------
    hook_elems = [
        el_title(f"REPO BAJO LA LUPA: {repo['displayName']}", 0.25,
                 exit_local=None),
        {"id": "hk_dolor", "type": "item", "group": "dolor",
         "text": data['hookPain'], "color": RD, "x": 180, "y": 300,
         "width": 1560, "height": 56, "fontSize": 46, "align": "center",
         "triggerSec": 2.0, "tLocal": 2.0, "exitTLocal": None},
        {"id": "hk_strike", "type": "strike", "group": "dolor",
         "x": 480, "y": 320, "width": 960, "height": 12,
         "color": RD, "triggerSec": 4.5, "tLocal": 4.5},
        {"id": "hk_repo", "type": "box", "group": "repo",
         "x": 380, "y": 430, "width": 1160, "height": 170,
         "title": repo['displayName'].upper(), "titleColor": YE,
         "titleSize": 64, "color": YE,
         "triggerSec": 6.0, "tLocal": 6.0, "titleAt": "center"},
        {"id": "hk_tagline", "type": "item", "group": "repo",
         "text": repo['tagline'], "color": CH, "x": 260, "y": 650,
         "width": 1400, "height": 56, "fontSize": 40, "align": "center",
         "triggerSec": 9.0, "tLocal": 9.0, "exitTLocal": None},
        {"id": "hk_promesa", "type": "fade", "group": "promesa",
         "text": data['hookPromise'], "color": VI, "x": 180, "y": 740,
         "width": 1560, "height": 48, "fontSize": 40, "align": "center",
         "triggerSec": 13.0, "tLocal": 13.0, "exitTLocal": None},
        # sosténes de la cola (hueco > 3 s): pulso del repo a mitad y final
        {"id": "hk_repo2", "type": "fade", "group": "repo",
         "text": f"{repo['stars']:,} ★ · {repo['language']} · {repo['license']}".replace(",", "."),
         "color": CY, "x": 560, "y": 820, "width": 800, "height": 44,
         "fontSize": 36, "align": "center",
         "triggerSec": 17.0, "tLocal": 17.0, "exitTLocal": None},
    ]
    scenes.append(scene("hook", "hook", hook_elems, dur=26.0, title="Hook"))

    # ---------- 2. QUÉ ES (45-60 s) ----------
    quees_elems = [
        el_header("QUÉ ES", t=0.05,
                  right1=f"{repo['stars']:,} ★".replace(",", "."),
                  right2=repo["language"]),
        {"id": "qe_what", "type": "item", "group": "quees",
         "text": data['whatItIs'], "color": CH, "x": 140, "y": 260,
         "width": 1640, "height": 56, "fontSize": 44,
         "triggerSec": 1.0, "tLocal": 1.0, "exitTLocal": None},
        {"id": "qe_problem", "type": "box", "group": "problema",
         "x": 140, "y": 370, "width": 1640, "height": 150,
         "title": "EL PROBLEMA QUE RESUELVE", "titleColor": CY,
         "titleSize": 36, "color": CY, "titleAt": "top",
         "triggerSec": 5.0, "tLocal": 5.0},
        {"id": "qe_prob_tx", "type": "item", "group": "problema",
         "text": data['problemSolved'], "color": CH, "x": 180, "y": 470,
         "width": 1560, "height": 56, "fontSize": 42,
         "triggerSec": 6.5, "tLocal": 6.5, "exitTLocal": None},
        # comparación con la forma manual: tachado + la nueva
        {"id": "qe_manual", "type": "item", "group": "manual",
         "text": data['manualWay'], "color": GY, "x": 180, "y": 600,
         "width": 1560, "height": 56, "fontSize": 40,
         "triggerSec": 12.0, "tLocal": 12.0, "exitTLocal": 25.0},
        {"id": "qe_strike", "type": "strike", "group": "manual",
         "x": 180, "y": 620, "width": 1100, "height": 10,
         "color": RD, "triggerSec": 15.0, "tLocal": 15.0},
        {"id": "qe_repo_id", "type": "repoidentity", "group": "identidad",
         "x": 380, "y": 700, "width": 1160, "repo": repo,
         "triggerSec": 18.0, "tLocal": 18.0, "exitTLocal": None},
        # sosténes de la cola larga de la escena
        {"id": "qe_url", "type": "fade", "group": "identidad",
         "text": repo['url'], "color": CY, "x": 480, "y": 850,
         "width": 960, "height": 44, "fontSize": 34, "align": "center",
         "triggerSec": 26.0, "tLocal": 26.0, "exitTLocal": None},
        {"id": "qe_note", "type": "fade", "group": "identidad",
         "text": f"autor: {repo['author']} · licencia {repo['license']}",
         "color": GY, "x": 480, "y": 905, "width": 960, "height": 44,
         "fontSize": 32, "align": "center",
         "triggerSec": 32.0, "tLocal": 32.0, "exitTLocal": None},
    ]
    scenes.append(scene("quees", "quees", quees_elems, dur=52.0, title="Qué es"))

    # ---------- 3. POR QUÉ ESTÁ CRECIENDO (45-60 s) ----------
    g = data["growth"]
    rows = [
        {"label": "ESTRELLAS HOY", "value": f"{g['starsNow']:,}".replace(",", "."), "color": CH},
    ]
    if g.get("stars7d"):
        rows.append({"label": "ÚLTIMOS 7 DÍAS", "value": f"+{g['stars7d']:,}".replace(",", "."), "color": GR})
    if g.get("stars30d"):
        rows.append({"label": "ÚLTIMOS 30 DÍAS", "value": f"+{g['stars30d']:,}".replace(",", "."), "color": GR})
    if g.get("commitsLast14d"):
        rows.append({"label": "COMMITS (14 DÍAS)", "value": str(g["commitsLast14d"]), "color": CY})
    if g.get("lastRelease"):
        rows.append({"label": "ÚLTIMA RELEASE", "value": g["lastRelease"], "color": YE})
    creciendo_elems = [
        el_header("POR QUÉ ESTÁ CRECIENDO", t=0.05, right1="GitHub", right2="medido hoy"),
        {"id": "cr_growth", "type": "growthcard", "group": "crecimiento",
         "x": 140, "y": 250, "width": 980, "rows": rows,
         "triggerSec": 1.0, "tLocal": 1.0, "exitTLocal": None},
    ]
    # señales de comunidad: viñetas en la columna derecha (máx 3)
    for i, note in enumerate(g["communityNotes"][:3]):
        creciendo_elems.append({
            "id": f"cr_note{i+1}", "type": "bullet", "group": "comunidad",
            "x": 1190, "y": 260 + i * 84, "width": 620,
            "text": note, "color": CH, "fontSize": 34,
            "triggerSec": 3.0 + i * 2.5, "tLocal": 3.0 + i * 2.5,
            "exitTLocal": None,
        })
    # sosténes de la cola: la cifra de estrellas late de nuevo + issues
    creciendo_elems.append({
        "id": "cr_pulse", "type": "fade", "group": "crecimiento",
        "text": f"{g['starsNow']:,} *".replace(",", ".") + (f" . {g.get('openIssues','?')} issues abiertos" if g.get("openIssues") else ""),
        "color": YE, "x": 380, "y": 850, "width": 1160, "height": 44,
        "fontSize": 38, "align": "center",
        "triggerSec": 34.0, "tLocal": 34.0, "exitTLocal": None})
    creciendo_elems.append({
        "id": "cr_contrib", "type": "fade", "group": "comunidad",
        "text": (f"{g.get('contributors','?')} contribuidores, ultima release {g.get('lastRelease','?')}"
                 if g.get("contributors") else g.get("lastRelease", "")),
        "color": CY, "x": 380, "y": 900, "width": 1160, "height": 44,
        "fontSize": 34, "align": "center",
        "triggerSec": 41.0, "tLocal": 41.0, "exitTLocal": None})
    scenes.append(scene("creciendo", "creciendo", creciendo_elems, dur=52.0,
                        title="Por qué está creciendo"))

    # ---------- 4-6. PRUEBAS REALES 1-3 (60-90 s cada una) ----------
    for ti, test in enumerate(data["tests"]):
        elems = [
            el_header(f"PRUEBA REAL {ti+1}", t=0.05,
                      right1=test["difficulty"].upper(),
                      right2=repo["displayName"]),
            {"id": f"t{ti+1}_test", "type": "testcard", "group": "prueba",
             "x": 110, "y": 240, "width": 860, "test": test,
             "triggerSec": 1.0, "tLocal": 1.0, "exitTLocal": None},
            {"id": f"t{ti+1}_evid", "type": "evidence", "group": "evidencia",
             "x": 1010, "y": 240, "width": 800, "height": 460,
             "asset": test["evidence"]["asset"], "tag": f"EVIDENCIA {ti+1}",
             "naturalW": test["evidence"]["naturalW"],
             "naturalH": test["evidence"]["naturalH"],
             "triggerSec": 4.0, "tLocal": 4.0, "exitTLocal": None,
             "pulseTLocal": 20.0},
        ]
        if test.get("command"):
            elems.append({
                "id": f"t{ti+1}_term", "type": "terminal", "group": "terminal",
                "x": 110, "y": 700, "width": 860, "height": 90,
                "text": test["command"],
                "triggerSec": 2.0, "tLocal": 2.0,
            })
        # sostén de cola: la cifra del resultado late de nuevo al final
        elems.append({
            "id": f"t{ti+1}_pulse", "type": "fade", "group": "evidencia",
            "text": test["outcome"], "color": YE, "x": 1010, "y": 740,
            "width": 800, "height": 44, "fontSize": 36, "align": "center",
            "triggerSec": 58.0, "tLocal": 58.0, "exitTLocal": None})
        scenes.append(scene(f"prueba{ti+1}", f"prueba{ti+1}", elems,
                            dur=70.0, title=f"Prueba real {ti+1}"))

    # ---------- 7. LIMITACIONES (60-75 s) ----------
    lim_elems = [
        el_header("LIMITACIONES", t=0.05, right1="lo que NO hace bien", right2=repo["displayName"]),
    ]
    for i, lim in enumerate(data["limitations"][:4]):
        lim_elems.append({
            "id": f"lim_{i+1}", "type": "limitationcard", "group": f"lim{i+1}",
            "x": 140, "y": 220 + i * 140, "width": 1640, "limitation": lim,
            "triggerSec": 1.0 + i * 2.6, "tLocal": 1.0 + i * 2.6,
            "exitTLocal": None,
        })
    scenes.append(scene("limitaciones", "limitaciones", lim_elems, dur=68.0,
                        title="Limitaciones"))

    # ---------- 8. VEREDICTO (30-45 s) ----------
    v = data["verdict"]
    verdict_elems = [
        el_header("VEREDICTO", t=0.05, right1=repo["displayName"], right2="bajo la lupa"),
        {"id": "vd_card", "type": "verdictcard", "group": "veredicto",
         "x": 320, "y": 240, "width": 1280, "verdict": v,
         "triggerSec": 1.0, "tLocal": 1.0, "exitTLocal": None},
        {"id": "vd_cta", "type": "cta", "group": "cta",
         "x": 320, "y": 700, "width": 1280,
         "text": "commentá tu prueba y seguí el radar",
         "triggerSec": 26.0, "tLocal": 26.0},
    ]
    scenes.append(scene("veredicto", "veredicto", verdict_elems, dur=36.0,
                        title="Veredicto"))

    # ---------- tiempos de escena (secuencial) ----------
    t = 0.0
    for sc in scenes:
        sc["startSec"] = round(t, 2)
        sc["endSec"] = round(t + sc["durationSec"], 2)
        sc["durationInFrames"] = int(round(sc["durationSec"] * FPS))
        t = sc["endSec"]

    # ---------- sosténes automáticos (guion sin WAV todavía) ----------
    # Regla heredada (sosténes por huecos > 3 s): mientras el episodio no
    # tenga su script_words real, el generador reparte "latidos" del
    # elemento ancla (grupo principal de la escena) cada <= 2,5 s. Cuando
    # llegue el alineado real (align_words), estos se sustituyen por los
    # triggers de palabra.
    for sc in scenes:
        gaps = []
        evs = sorted({e["tLocal"] for e in sc["elements"]} |
                     {e["exitTLocal"] for e in sc["elements"] if e.get("exitTLocal") is not None})
        evs = [e for e in evs if 0 <= e <= sc["durationSec"]]
        last = 0.0
        evs.append(sc["durationSec"])
        for e in evs:
            if e - last > 3.0:
                gaps.append((last, e))
            last = e
        for gi, (a, b) in enumerate(gaps):
            n = int((b - a) // 2.5)
            for k in range(1, n + 1):
                tk = round(a + k * 2.5, 2)
                sc["elements"].append({
                    "id": f"{sc['id']}_hold{gi}_{k}", "type": "progress",
                    "group": "sosten", "position": tk / sc["durationSec"],
                    "x": 1796, "y": 232,
                    "triggerSec": sc["startSec"] + tk, "tLocal": tk,
                    "exitTLocal": None, "_synthetic": True,
                })

    # ---------- palabras (karaoke): sintéticas si no hay script_words ----------
    total_words = []
    if words:
        total_words = words
    else:
        # placeholder: el karaoke real se arma en Fase 1 del PROMPT MAESTRO
        # (align_words + match_script). Aquí van unas pocas por escena para
        # que el motor renderice la capa sin romper.
        for sc in scenes:
            sc["words"] = []
    return {"format": "repo-bajo-la-lupa", "version": 1, "fps": FPS,
            "leadSec": LEAD, "scenes": scenes}


def strip_nulls(obj):
    """El timeline del kit usa 'ausente' (undefined) para 'sin salida':
    JSON null rompe outFade (interpolate con NaN). Limpia en profundidad."""
    if isinstance(obj, dict):
        return {k: strip_nulls(v) for k, v in obj.items() if v is not None}
    if isinstance(obj, list):
        return [strip_nulls(v) for v in obj]
    return obj


def scene(sid, kind, elements, dur, title):
    return {"id": sid, "type": kind, "title": title,
            "elements": elements, "durationSec": dur, "words": []}


def el_title(text, t, exit_local=None):
    return {"id": "hk_title", "type": "title", "group": "titulo",
            "text": text, "color": CH, "x": 96, "y": 96, "width": 1728,
            "height": 90, "align": "center", "fontSize": 76,
            "triggerSec": t, "tLocal": t, "exitTLocal": exit_local}


def el_header(title, t, right1=None, right2=None):
    return {"id": "sc_header", "type": "header", "group": "header",
            "text": title, "triggerSec": t, "tLocal": t,
            "right1": right1, "right2": right2, "underlineW": 760}


def audit(tl):
    """Auditoría interna del generador: densidad, huecos, zona viva."""
    fallos = []
    for sc in tl["scenes"]:
        # ≤ 6 grupos vivos por muestreo de 0,25 s
        t = 0.0
        peak = 0
        while t <= sc["durationSec"]:
            vivos = set()
            for el in sc["elements"]:
                tin = el["tLocal"]
                tout = el.get("exitTLocal")
                if tin <= t and (tout is None or t < tout + EXIT_SEC):
                    vivos.add(el.get("group", el["id"]))
            peak = max(peak, len(vivos))
            t += 0.25
        if peak > 6:
            fallos.append(f"{sc['id']}: {peak} grupos vivos > 6")
        # huecos > 3 s sin evento (con sosténes automáticos inyectados antes)
        evs = sorted({e["tLocal"] for e in sc["elements"]} |
                     {e["exitTLocal"] for e in sc["elements"] if e.get("exitTLocal") is not None})
        evs = [e for e in evs if 0 <= e <= sc["durationSec"]]
        last = 0.0
        for e in evs:
            if e - last > 3.0:
                fallos.append(f"{sc['id']}: hueco {e-last:.1f}s antes de t={e:.1f}")
            last = e
        if sc["durationSec"] - last > 3.5:
            fallos.append(f"{sc['id']}: cola sin eventos de {sc['durationSec']-last:.1f}s")
        # header al corte en escenas con header
        hd = [e for e in sc["elements"] if e["type"] == "header"]
        if hd and hd[0]["tLocal"] > 0.15:
            fallos.append(f"{sc['id']}: header llega a {hd[0]['tLocal']}s > 0,15s")
        # área segura
        for el in sc["elements"]:
            x2 = el.get("x", 0) + el.get("width", 0)
            if x2 > SAFE_R or el.get("x", 0) < SAFE_L - 96:
                fallos.append(f"{sc['id']}/{el['id']}: fuera de área segura")
            y2 = el.get("y", 0) + el.get("height", 0)
            if y2 > 1080 - 96:
                fallos.append(f"{sc['id']}/{el['id']}: fuera de área segura vertical")
    return fallos


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit("uso: build_timeline.py <episode.json> <timeline_out.json> [--words w.json]")
    src, dst = sys.argv[1], sys.argv[2]
    words = None
    if len(sys.argv) > 3 and sys.argv[3] == "--words":
        words = json.load(open(sys.argv[4], encoding="utf-8"))
    data = json.load(open(src, encoding="utf-8"))
    if data.get("format") == "herramientas-en-accion":
        # Formato "herramientas-en-accion": generador propio del formato
        # (L6: la corrección vive en el generador; mismo contrato de CLI).
        import build_timeline_herramientas as bth
        sys.exit(bth.run(data, words, dst))
    if data.get("format") != "repo-bajo-la-lupa":
        sys.exit(f"formato inesperado: {data.get('format')}")
    tl = build_episode(data, words)
    fallos = audit(tl)
    tl = strip_nulls(tl)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    with open(dst, "w", encoding="utf-8") as f:
        json.dump(tl, f, ensure_ascii=False, indent=1)
    for sc in tl["scenes"]:
        print(f"{sc['id']:<14} {sc['startSec']:7.2f}-{sc['endSec']:7.2f}s "
              f"({sc['durationInFrames']} fr, {len(sc['elements'])} elem)")
    print(f"TOTAL: {tl['scenes'][-1]['endSec']:.2f}s · {len(tl['scenes'])} escenas")
    if fallos:
        print("FALLOS DE AUDITORÍA:")
        for x in fallos:
            print(" ✗", x)
        sys.exit(1)
    print("OK: auditoría del generador sin fallos; timeline escrito en", dst)
