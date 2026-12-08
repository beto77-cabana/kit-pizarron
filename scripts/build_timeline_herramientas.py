#!/usr/bin/env python3
"""build_timeline_herramientas.py — Generador del timeline del formato
"herramientas-en-accion" (3 herramientas por video, 12-16 min).

Despachado por scripts/build_timeline.py cuando episode.json declara
format == "herramientas-en-accion" (L6: la corrección vive en el generador).
Convenciones heredadas del kit (build_timeline.py):

- TODOS los tiempos del JSON están en tiempo de VIDEO; los campos *Local
  (tLocal, exitTLocal, pulseTLocal, badgePopTLocal) se derivan restando el
  inicio de escena. El generador solo asigna ZONAS (x, y, ancho, alto
  máximo); la geometría fina de texto la decide el componente en el
  navegador con centerInk (L4). Python no mide texto para alturas.
- trigger = beat de audio del guion; sin WAV real (episodio de humo) los
  tiempos son de guion sintéticos y el timeline queda marcado
  audioAnchored=false (el QA distingue humo de episodio real).
- exitSec por elemento: EXIT_SEC 0,3 s; regla de zona: salida completa +
  gap de 2 frames antes de que otro elemento entre en la misma bbox.
- <= 6 grupos vivos por instante; ningún tramo > 3 s sin evento (los
  sosténes automáticos —progress ticks— cubren las pausas de lectura).
- Header al corte (<= 0,15 s) en TODAS las escenas salvo el hook.
- Regla de estrellas (L5): el círculo SOLO se emite si el OCR verificó la
  cifra (starsOcrVerified + starsEllipse en los datos); si no, el header
  usa el fallback del kit (badge pop 1,3x + subrayado).

Duraciones objetivo: hook 25-40 s, contexto 45-60 s, cada herramienta
210-270 s (3:30-4:30), comparación 45-70 s, cierre 25-45 s; total 720-960 s
(12-16 min). El QA (qa_herramientas_en_accion.py) controla los rangos.

Uso (directo o vía build_timeline.py):
  python3 scripts/build_timeline_herramientas.py \
      templates/herramientas-en-accion/example_episode.json \
      templates/herramientas-en-accion/timeline_example.json
  # con audio real:
  python3 scripts/build_timeline_herramientas.py ep.json tl.json \
      --words episodes/<slug>/script_words.json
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

# Paleta semántica (brands/pizarron/theme.ts); el componente colorea.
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

# Duraciones de escena del formato (dentro de los rangos del QA).
DUR_HOOK = 32.0
DUR_CONTEXTO = 52.0
DUR_HERRAMIENTA = 235.0
DUR_COMPARACION = 52.0
DUR_CIERRE = 38.0

SCENE_IDS = ["hook", "contexto", "herramienta1", "herramienta2",
             "herramienta3", "comparacion", "cierre"]


def fmt_stars(n):
    """8.940 — separador de miles es-AR (convención del kit)."""
    return f"{n:,}".replace(",", ".")


def build_hook(data):
    tools = data["tools"]
    results = [t["observedResult"] for t in tools]
    befores = [
        "20 min cortando a mano",
        "capturas a mano en Figma",
        "diapositivas a mano",
    ]
    cards = []
    xs = [124, 720, 1316]
    for i, tool in enumerate(tools):
        short = tool["name"].upper()
        cards.append({
            "id": f"hk_out{i+1}", "type": "outcomepreview", "group": "resultados",
            "x": xs[i], "y": 330, "width": 480,
            "toolName": short, "before": befores[i],
            "result": results[i].split(",")[0],
            "accent": [YE, CY, VI][i],
            "triggerSec": 4.5 + i * 2.5, "tLocal": 4.5 + i * 2.5,
            "exitTLocal": None,
        })
    return [
        {"id": "hk_title", "type": "title", "group": "titulo",
         "text": "HERRAMIENTAS EN ACCIÓN", "color": CH, "x": 96, "y": 96,
         "width": 1728, "height": 90, "align": "center", "fontSize": 76,
         "triggerSec": 0.25, "tLocal": 0.25, "exitTLocal": None},
        {"id": "hk_sub", "type": "fade", "group": "subtitulo",
         "text": "3 herramientas · 1 episodio · instaladas y probadas en vivo",
         "color": VI, "x": 180, "y": 235, "width": 1560, "height": 48,
         "fontSize": 40, "align": "center",
         "triggerSec": 2.0, "tLocal": 2.0, "exitTLocal": None},
        *cards,
        {"id": "hk_promesa", "type": "fade", "group": "promesa",
         "text": data["centralPromise"], "color": YE, "x": 180, "y": 700,
         "width": 1560, "height": 48, "fontSize": 40, "align": "center",
         "triggerSec": 13.5, "tLocal": 13.5, "exitTLocal": None},
        {"id": "hk_public", "type": "fade", "group": "promesa",
         "text": f"para: {data['targetAudience']}", "color": GY,
         "x": 180, "y": 775, "width": 1560, "height": 44, "fontSize": 34,
         "align": "center", "triggerSec": 19.0, "tLocal": 19.0,
         "exitTLocal": None},
        {"id": "hk_pulse", "type": "fade", "group": "promesa",
         "text": "sin humo: instalación, prueba real y fallo incluidos",
         "color": CY, "x": 180, "y": 840, "width": 1560, "height": 44,
         "fontSize": 34, "align": "center", "triggerSec": 25.0,
         "tLocal": 25.0, "exitTLocal": None},
    ]


def build_contexto(data):
    elems = [
        el_header("POR QUÉ AHORA", right1="3 herramientas",
                  right2="probadas hoy"),
    ]
    for i, line in enumerate(data["contextLines"]):
        elems.append({
            "id": f"ctx{i+1}", "type": "item", "group": "contexto",
            "text": line, "color": CH, "x": 140, "y": 250 + i * 88,
            "width": 1640, "height": 56, "fontSize": 42,
            "triggerSec": 1.0 + i * 7.0, "tLocal": 1.0 + i * 7.0,
            "exitTLocal": 33.0 + i * 0.5,
        })
    elems.append({
        "id": "ctx_public", "type": "box", "group": "audiencia",
        "x": 380, "y": 500, "width": 1160, "height": 150,
        "title": "TU CONTEXTO", "titleColor": VI, "titleSize": 36,
        "color": VI, "titleAt": "top",
        "triggerSec": 20.0, "tLocal": 20.0, "exitTLocal": 34.0,
    })
    elems.append({
        "id": "ctx_pub_tx", "type": "item", "group": "audiencia",
        "text": data["targetAudience"], "color": CH, "x": 420, "y": 570,
        "width": 1080, "height": 56, "fontSize": 40, "align": "center",
        "triggerSec": 21.5, "tLocal": 21.5, "exitTLocal": 34.0,
    })
    # el flujo del episodio: instalar → probar → veredicto
    flujo = ["1 · instalación", "2 · prueba real", "3 · veredicto"]
    for i, f in enumerate(flujo):
        elems.append({
            "id": f"ctx_flujo{i+1}", "type": "bullet", "group": "flujo",
            "x": 420 + (i % 2) * 560, "y": 700 + (i // 2) * 70,
            "width": 520, "text": f, "color": CY, "fontSize": 36,
            "icon": ["›", "›", "›"][i],
            "triggerSec": 36.0 + i * 3.0, "tLocal": 36.0 + i * 3.0,
            "exitTLocal": None,
        })
    elems.append({
        "id": "ctx_next", "type": "fade", "group": "flujo",
        "text": "arrancamos con la herramienta 1", "color": YE,
        "x": 480, "y": 780, "width": 960, "height": 44, "fontSize": 34,
        "align": "center", "triggerSec": 46.0, "tLocal": 46.0,
        "exitTLocal": None,
    })
    # sostén del hueco 21,5 → 36 (lectura del contexto)
    elems.append({
        "id": "ctx_pulse", "type": "fade", "group": "audiencia",
        "text": "el ruido es el problema: esto las prueba por vos", "color": VI,
        "x": 240, "y": 680, "width": 1440, "height": 44, "fontSize": 32,
        "align": "center", "triggerSec": 28.0, "tLocal": 28.0,
        "exitTLocal": 33.0,
    })
    return elems


def build_herramienta(idx, tool, data):
    """Escena de una herramienta: promesa → prueba social (+badges) →
    casos de uso → instalación → demo (esperado/observado) → limitación
    → veredicto. Tiempos locales de la escena (DUR_HERRAMIENTA)."""
    sid = f"herramienta{idx+1}"
    name = tool["name"].upper()
    elems = [
        el_header(f"HERRAMIENTA {idx+1} — {name}",
                   right1=f"{fmt_stars(tool['stars'])} ★",
                   right2=f"{tool['license']} · {tool['language']}"),
    ]
    # fallback del kit para la cifra de estrellas: badge pop + subrayado.
    # (el círculo starellipse SOLO se emite con starsOcrVerified, abajo).
    elems[0]["badgePopTLocal"] = 11.0
    # ---------- promesa ----------
    elems.append({
        "id": f"h{idx+1}_pr_box", "type": "box", "group": "promesa",
        "x": 140, "y": 210, "width": 1640, "height": 150,
        "title": "LA PROMESA", "titleColor": YE, "titleSize": 36,
        "color": YE, "titleAt": "top",
        "triggerSec": 1.2, "tLocal": 1.2, "exitTLocal": 26.0,
    })
    elems.append({
        "id": f"h{idx+1}_pr_tx", "type": "item", "group": "promesa",
        "text": tool["oneLiner"], "color": CH, "x": 180, "y": 300,
        "width": 1560, "height": 56, "fontSize": 42, "align": "center",
        "triggerSec": 2.4, "tLocal": 2.4, "exitTLocal": 26.2,
    })
    # ---------- prueba social: cifra con FECHA + badges ----------
    elems.append({
        "id": f"h{idx+1}_so_stars", "type": "item", "group": "social",
        "text": f"★ {fmt_stars(tool['stars'])} · medido el {tool['starsMeasuredAt']}",
        "color": CY, "x": 140, "y": 420, "width": 1640, "height": 56,
        "fontSize": 44, "align": "center",
        "triggerSec": 8.0, "tLocal": 8.0, "exitTLocal": 40.0,
    })
    # círculo de estrellas: SOLO con OCR verificado (regla L5 del kit)
    if tool.get("starsOcrVerified") and tool.get("starsEllipse"):
        e = tool["starsEllipse"]
        elems.append({
            "id": f"h{idx+1}_so_ellipse", "type": "starellipse",
            "group": "social", "cx": e["cx"], "cy": e["cy"], "r": e["r"],
            "color": YE, "strokeWidth": 4,
            "triggerSec": 10.5, "tLocal": 10.5,
        })
    elems.append({
        "id": f"h{idx+1}_so_diff", "type": "difficultybadge", "group": "social",
        "x": 560, "y": 512, "difficulty": tool["difficulty"],
        "triggerSec": 10.5, "tLocal": 10.5, "exitTLocal": 40.0,
    })
    elems.append({
        "id": f"h{idx+1}_so_cost", "type": "costbadge", "group": "social",
        "x": 980, "y": 512, "cost": tool["cost"]["kind"],
        "triggerSec": 13.0, "tLocal": 13.0, "exitTLocal": 40.0,
    })
    # ---------- qué está haciendo la gente ----------
    cases = tool["whatPeopleDo"][:5]
    grid_h = 116 + ((len(cases) + 1) // 2) * 86 + 24
    elems.append({
        "id": f"h{idx+1}_uc_box", "type": "box", "group": "gente",
        "x": 140, "y": 210, "width": 1640, "height": grid_h,
        "title": "QUÉ ESTÁ HACIENDO LA GENTE", "titleColor": VI,
        "titleSize": 36, "color": VI, "titleAt": "top",
        "triggerSec": 28.0, "tLocal": 28.0, "exitTLocal": 62.0,
    })
    elems.append({
        "id": f"h{idx+1}_uc_grid", "type": "usecasegrid", "group": "gente",
        "x": 200, "y": 330, "width": 1520, "cases": cases,
        "fontSize": 34, "cols": 2,
        "triggerSec": 29.5, "tLocal": 29.5, "exitTLocal": 62.2,
    })
    # sostén de lectura de los casos (hueco 29,5 → 62)
    elems.append({
        "id": f"h{idx+1}_uc_pulse", "type": "fade", "group": "gente",
        "text": "casos reales de la comunidad: issues, hilos y demos",
        "color": GY, "x": 240, "y": 560, "width": 1440, "height": 44,
        "fontSize": 32, "align": "center",
        "triggerSec": 48.0, "tLocal": 48.0, "exitTLocal": 61.0,
    })
    # ---------- instalación ----------
    elems.append({
        "id": f"h{idx+1}_in_steps", "type": "installsteps", "group": "install",
        "x": 140, "y": 210, "width": 1000, "steps": tool["installSteps"][:5],
        "requirements": tool.get("requirements", ""),
        "triggerSec": 64.0, "tLocal": 64.0, "exitTLocal": 126.0,
    })
    ev = tool.get("captures", {}).get("install")
    if ev:
        elems.append({
            "id": f"h{idx+1}_in_evid", "type": "evidence", "group": "evid",
            "x": 1180, "y": 260, "width": 580, "height": 420,
            "asset": ev["asset"], "tag": "INSTALACIÓN",
            "naturalW": ev["naturalW"], "naturalH": ev["naturalH"],
            "triggerSec": 66.0, "tLocal": 66.0, "exitTLocal": 126.2,
            "pulseTLocal": 100.0,
        })
    # sostén de la instalación (hueco 66 → 126): resumen de pasos, comando
    # principal y requisitos laten escalonados durante la lectura
    n_fail = sum(1 for s in tool["installSteps"] if s.get("outcome") == "fallo")
    elems.append({
        "id": f"h{idx+1}_in_pulse0", "type": "fade", "group": "install",
        "text": (f"{len(tool['installSteps'])} pasos, {n_fail} con fallo ✗"
                 if n_fail else f"{len(tool['installSteps'])} pasos, todos con check ✓"),
        "color": GY, "x": 180, "y": 740, "width": 1000, "height": 44,
        "fontSize": 32, "align": "center", "triggerSec": 80.0,
        "tLocal": 80.0, "exitTLocal": 90.0,
    })
    main_cmd = next((s["command"] for s in tool["installSteps"] if s.get("command")), None)
    if main_cmd:
        elems.append({
            "id": f"h{idx+1}_in_pulse", "type": "fade", "group": "install",
            "text": f"comando principal: {main_cmd}", "color": CY,
            "x": 180, "y": 740, "width": 1000, "height": 44, "fontSize": 32,
            "align": "center", "triggerSec": 92.0, "tLocal": 92.0,
            "exitTLocal": 102.0,
        })
    if tool.get("requirements"):
        elems.append({
            "id": f"h{idx+1}_in_pulse2", "type": "fade", "group": "install",
            "text": f"requisitos: {tool['requirements']}", "color": GY,
            "x": 180, "y": 740, "width": 1000, "height": 44, "fontSize": 32,
            "align": "center", "triggerSec": 104.0, "tLocal": 104.0,
            "exitTLocal": 114.0,
        })
    # ---------- demo: prueba real + esperado/observado ----------
    elems.append({
        "id": f"h{idx+1}_rt_card", "type": "realtest", "group": "demo",
        "x": 140, "y": 210, "width": 1000, "test": tool["realTest"],
        "triggerSec": 128.0, "tLocal": 128.0, "exitTLocal": 186.0,
    })
    # sostén temprano de la demo (hueco 130 → 146)
    elems.append({
        "id": f"h{idx+1}_rt_in", "type": "fade", "group": "demo",
        "text": "entrada → ejecución → salida, sin cortes", "color": VI,
        "x": 180, "y": 660, "width": 1000, "height": 44, "fontSize": 32,
        "align": "center", "triggerSec": 138.0, "tLocal": 138.0,
        "exitTLocal": 145.0,
    })
    res = tool.get("captures", {}).get("result") or tool.get("captures", {}).get("failure")
    if res:
        elems.append({
            "id": f"h{idx+1}_rt_evid", "type": "evidence", "group": "evid",
            "x": 1180, "y": 260, "width": 580, "height": 420,
            "asset": res["asset"], "tag": "RESULTADO",
            "naturalW": res["naturalW"], "naturalH": res["naturalH"],
            "triggerSec": 130.0, "tLocal": 130.0, "exitTLocal": 186.2,
            "pulseTLocal": 165.0,
        })
    elems.append({
        "id": f"h{idx+1}_ex_esp", "type": "item", "group": "resultado",
        "text": f"ESPERADO: {tool['expectedResult']}", "color": YE,
        "x": 1180, "y": 700, "width": 580, "height": 56, "fontSize": 32,
        "triggerSec": 146.0, "tLocal": 146.0, "exitTLocal": 185.0,
    })
    elems.append({
        "id": f"h{idx+1}_ex_obs", "type": "item", "group": "resultado",
        "text": f"OBSERVADO: {tool['observedResult']}", "color": GR,
        "x": 1180, "y": 770, "width": 580, "height": 56, "fontSize": 32,
        "triggerSec": 156.0, "tLocal": 156.0, "exitTLocal": 185.0,
    })
    # sostén de la demo (hueco 156 → 185): la salida late de nuevo
    elems.append({
        "id": f"h{idx+1}_rt_pulse", "type": "fade", "group": "demo",
        "text": f"salida: {tool['realTest']['output']}", "color": YE,
        "x": 180, "y": 660, "width": 1000, "height": 44, "fontSize": 32,
        "align": "center", "triggerSec": 168.0, "tLocal": 168.0,
        "exitTLocal": 184.0,
    })
    # ---------- limitación (mínimo 1; el QA lo exige en los datos) ----------
    lim = tool["limitations"][0]
    elems.append({
        "id": f"h{idx+1}_lim_box", "type": "box", "group": "lim",
        "x": 140, "y": 210, "width": 1640, "height": 150,
        "title": "LIMITACIÓN", "titleColor": RD, "titleSize": 36,
        "color": RD, "titleAt": "top",
        "triggerSec": 188.0, "tLocal": 188.0, "exitTLocal": 203.5,
    })
    elems.append({
        "id": f"h{idx+1}_lim_tx", "type": "item", "group": "lim",
        "text": f"{lim['what']} — {lim['impact']}", "color": CH,
        "x": 180, "y": 300, "width": 1560, "height": 56, "fontSize": 40,
        "align": "center",
        "triggerSec": 189.5, "tLocal": 189.5, "exitTLocal": 203.5,
    })
    if len(tool.get("limitations", [])) > 1:
        lim2 = tool["limitations"][1]
        elems.append({
            "id": f"h{idx+1}_lim_tx2", "type": "fade", "group": "lim",
            "text": f"además: {lim2['what']}", "color": GY,
            "x": 180, "y": 380, "width": 1560, "height": 44, "fontSize": 34,
            "align": "center",
            "triggerSec": 195.5, "tLocal": 195.5, "exitTLocal": 203.5,
        })
    # ---------- veredicto ----------
    elems.append({
        "id": f"h{idx+1}_vd_card", "type": "tooverdict", "group": "veredicto",
        "x": 380, "y": 330, "width": 1160, "toolName": name,
        "verdict": tool["verdict"], "forWhom": tool["forWhom"],
        "triggerSec": 206.0, "tLocal": 206.0, "exitTLocal": None,
    })
    # ---------- sosténes de cola ----------
    nxt = (["herramienta 2", "herramienta 3", "la comparación final"][idx]
           if idx < 3 else "el cierre")
    elems.append({
        "id": f"h{idx+1}_vd_next", "type": "fade", "group": "veredicto",
        "text": f"siguiente: {nxt}", "color": VI,
        "x": 180, "y": 700, "width": 1560, "height": 44, "fontSize": 34,
        "align": "center", "triggerSec": 218.0, "tLocal": 218.0,
        "exitTLocal": None,
    })
    elems.append({
        "id": f"h{idx+1}_vd_pulse", "type": "fade", "group": "veredicto",
        "text": f"{fmt_stars(tool['stars'])} ★ · veredicto: {tool['verdict']}",
        "color": CY, "x": 180, "y": 765, "width": 1560, "height": 44,
        "fontSize": 34, "align": "center", "triggerSec": 225.0,
        "tLocal": 225.0, "exitTLocal": None,
    })
    return elems


def build_comparacion(data):
    rows = []
    for i, tool in enumerate(data["tools"]):
        rows.append({
            "name": tool["name"].upper(),
            "difficulty": tool["difficulty"],
            "bestUse": data["comparison"][i]["bestUse"],
            "risk": data["comparison"][i]["risk"],
            "verdict": tool["verdict"],
        })
    elems = [
        el_header("COMPARACIÓN FINAL", right1="3 herramientas",
                  right2="según tu caso"),
        {"id": "cp_table", "type": "comparisontable", "group": "tabla",
         "x": 100, "y": 230, "rows": rows,
         "triggerSec": 1.0, "tLocal": 1.0, "exitTLocal": None},
        {"id": "cp_pulse", "type": "fade", "group": "tabla",
         "text": "3 herramientas, 5 columnas, sin adornos", "color": GY,
         "x": 180, "y": 680, "width": 1560, "height": 44, "fontSize": 34,
         "align": "center", "triggerSec": 12.0, "tLocal": 12.0,
         "exitTLocal": 17.0},
        {"id": "cp_cual", "type": "box", "group": "cual",
         "x": 140, "y": 650, "width": 1640, "height": 190,
         "title": "¿CUÁL USAR SEGÚN TU CASO?", "titleColor": VI,
         "titleSize": 36, "color": VI, "titleAt": "top",
         "triggerSec": 18.0, "tLocal": 18.0, "exitTLocal": 39.5},
    ]
    for i, cmp_ in enumerate(data["comparison"]):
        elems.append({
            "id": f"cp_case{i+1}", "type": "bullet", "group": "cual",
            "x": 200, "y": 725 + i * 60, "width": 1520,
            "text": f"para {cmp_['bestUse']}: {data['tools'][i]['name'].upper()}",
            "color": CH, "fontSize": 34, "icon": "›",
            "triggerSec": 20.0 + i * 4.0, "tLocal": 20.0 + i * 4.0,
            "exitTLocal": 39.5,
        })
    elems.append({
        "id": "cp_next", "type": "fade", "group": "cual",
        "text": "la recomendación concreta, en el cierre", "color": VI,
        "x": 180, "y": 720, "width": 1560, "height": 44, "fontSize": 34,
        "align": "center", "triggerSec": 42.0, "tLocal": 42.0,
        "exitTLocal": None,
    })
    return elems


def build_cierre(data):
    tools = data["tools"]
    return [
        el_header("CIERRE", right1="recomendación",
                  right2="herramientas en acción"),
        {"id": "cl_rec_box", "type": "box", "group": "recomendacion",
         "x": 140, "y": 210, "width": 1640, "height": 170,
         "title": "MI RECOMENDACIÓN", "titleColor": YE, "titleSize": 36,
         "color": YE, "titleAt": "top",
         "triggerSec": 1.0, "tLocal": 1.0, "exitTLocal": None},
        {"id": "cl_rec_tx", "type": "item", "group": "recomendacion",
         "text": data["closing"]["recommendation"], "color": CH,
         "x": 180, "y": 300, "width": 1560, "height": 56, "fontSize": 40,
         "align": "center", "triggerSec": 2.4, "tLocal": 2.4,
         "exitTLocal": None},
        {"id": "cl_na", "type": "item", "group": "accion",
         "text": f"PRÓXIMO PASO: {data['closing']['nextAction']}",
         "color": GR, "x": 140, "y": 450, "width": 1640, "height": 56,
         "fontSize": 40, "align": "center", "triggerSec": 12.0,
         "tLocal": 12.0, "exitTLocal": None},
        {"id": "cl_verdicts", "type": "fade", "group": "accion",
         "text": " · ".join(
             f"{t['name'].upper()}: {t['verdict']}" for t in tools),
         "color": CY, "x": 140, "y": 545, "width": 1640, "height": 44,
         "fontSize": 36, "align": "center", "triggerSec": 19.0,
         "tLocal": 19.0, "exitTLocal": None},
        {"id": "cl_cta", "type": "cta", "group": "cta",
         "x": 320, "y": 660, "width": 1280,
         "text": "comentá cuál probaste y seguí el radar en PIZARRÓN",
         "triggerSec": 26.0, "tLocal": 26.0},
    ]


def el_header(title, t=0.05, right1=None, right2=None):
    return {"id": "sc_header", "type": "header", "group": "header",
            "text": title, "triggerSec": t, "tLocal": t,
            "right1": right1, "right2": right2, "underlineW": 760}


def build_episode(data, words=None):
    """Construye el timeline completo desde los datos del episodio."""
    durs = [DUR_HOOK, DUR_CONTEXTO,
            DUR_HERRAMIENTA, DUR_HERRAMIENTA, DUR_HERRAMIENTA,
            DUR_COMPARACION, DUR_CIERRE]
    builders = [
        lambda: build_hook(data),
        lambda: build_contexto(data),
        lambda: build_herramienta(0, data["tools"][0], data),
        lambda: build_herramienta(1, data["tools"][1], data),
        lambda: build_herramienta(2, data["tools"][2], data),
        lambda: build_comparacion(data),
        lambda: build_cierre(data),
    ]
    titles = ["Hook", "Contexto", "Herramienta 1", "Herramienta 2",
              "Herramienta 3", "Comparación final", "Cierre"]
    scenes = []
    for sid, dur, build, title in zip(SCENE_IDS, durs, builders, titles):
        elems = build()
        # tiempos de escena: triggerSec global = startSec + tLocal
        scenes.append({"id": sid, "type": sid, "title": title,
                       "elements": elems, "durationSec": dur, "words": []})
    # fronteras secuenciales + tLocal/triggerSec coherentes
    t = 0.0
    for sc in scenes:
        sc["startSec"] = round(t, 2)
        sc["endSec"] = round(t + sc["durationSec"], 2)
        sc["durationInFrames"] = int(round(sc["durationSec"] * FPS))
        for el in sc["elements"]:
            el["tLocal"] = round(el.get("tLocal", el.get("triggerSec", 0)), 2)
            if el.get("exitTLocal") is not None:
                el["exitTLocal"] = round(min(el["exitTLocal"],
                                            sc["durationSec"] - 0.1), 2)
            el["triggerSec"] = round(sc["startSec"] + el["tLocal"], 2)
        t = sc["endSec"]

    # ---------- sosténes automáticos (guion sin WAV todavía) ----------
    # Regla heredada (huecos > 3 s): mientras el episodio no tenga su
    # script_words real, el generador reparte "latidos" (progress ticks)
    # cada <= 2,5 s. Con el alineado real (align_words) se sustituyen por
    # triggers de palabra.
    for sc in scenes:
        evs = sorted({e["tLocal"] for e in sc["elements"]} |
                     {e["exitTLocal"] for e in sc["elements"]
                      if e.get("exitTLocal") is not None})
        evs = [e for e in evs if 0 <= e <= sc["durationSec"]]
        last = 0.0
        gaps = []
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

    # ---------- palabras (karaoke) ----------
    if words:
        # anclado a audio real: el alineado reparte las palabras por escena
        for sc in scenes:
            sc["words"] = [w for w in words
                           if sc["startSec"] <= w["start"] < sc["endSec"]]

    return {"format": "herramientas-en-accion", "version": 1, "fps": FPS,
            "leadSec": LEAD,
            # audio real (script_words) vs tiempos sintéticos de guion
            "audioAnchored": bool(words),
            "scenes": scenes}


def strip_nulls(obj):
    """El timeline del kit usa 'ausente' (undefined) para 'sin salida':
    JSON null rompe outFade (interpolate con NaN). Limpia en profundidad."""
    if isinstance(obj, dict):
        return {k: strip_nulls(v) for k, v in obj.items() if v is not None}
    if isinstance(obj, list):
        return [strip_nulls(v) for v in obj]
    return obj


def audit(tl):
    """Auditoría interna del generador: vivos, huecos, zona viva, safe area."""
    fallos = []
    for sc in tl["scenes"]:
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
        evs = sorted({e["tLocal"] for e in sc["elements"]} |
                     {e["exitTLocal"] for e in sc["elements"]
                      if e.get("exitTLocal") is not None})
        evs = [e for e in evs if 0 <= e <= sc["durationSec"]]
        last = 0.0
        for e in evs:
            if e - last > 3.0:
                fallos.append(f"{sc['id']}: hueco {e-last:.1f}s antes de t={e:.1f}")
            last = e
        if sc["durationSec"] - last > 3.5:
            fallos.append(f"{sc['id']}: cola sin eventos de {sc['durationSec']-last:.1f}s")
        hd = [e for e in sc["elements"] if e["type"] == "header"]
        if hd and hd[0]["tLocal"] > 0.15:
            fallos.append(f"{sc['id']}: header llega a {hd[0]['tLocal']}s > 0,15s")
        if sc["id"] != "hook" and not hd:
            fallos.append(f"{sc['id']}: falta el header")
        # área segura (header/progress/strike viven en el margen por diseño)
        for el in sc["elements"]:
            if el["type"] in ("header", "progress", "strike", "starellipse"):
                continue
            x2 = el.get("x", 0) + el.get("width", 0)
            if x2 > SAFE_R or el.get("x", 0) < SAFE_L - 96:
                fallos.append(f"{sc['id']}/{el['id']}: fuera de área segura")
            y2 = el.get("y", 0) + el.get("height", 0)
            if y2 > 1080 - 96:
                fallos.append(f"{sc['id']}/{el['id']}: fuera de área segura vertical")
    return fallos


def run(data, words, dst):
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
        return 1
    print("OK: auditoría del generador sin fallos; timeline escrito en", dst)
    return 0


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit("uso: build_timeline_herramientas.py <episode.json> "
                 "<timeline_out.json> [--words w.json]")
    src, dst = sys.argv[1], sys.argv[2]
    words = None
    if len(sys.argv) > 3 and sys.argv[3] == "--words":
        words = json.load(open(sys.argv[4], encoding="utf-8"))
    data = json.load(open(src, encoding="utf-8"))
    if data.get("format") != "herramientas-en-accion":
        sys.exit(f"formato inesperado: {data.get('format')}")
    sys.exit(run(data, words, dst))
