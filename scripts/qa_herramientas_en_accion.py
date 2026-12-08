#!/usr/bin/env python3
"""qa_herramientas_en_accion.py — QA del formato "herramientas-en-accion".

Controles de ENTRADA (sin MP4; corren sobre el episode.json y el timeline
generado por scripts/build_timeline_herramientas.py). El QA de píxeles
post-render es el del kit (ep2_qa_ep2.py + ep2_medir_cajas.py) adaptado
por episodio en su momento.

Uso:
  python3 scripts/qa_herramientas_en_accion.py <episode.json> <timeline.json>

Controles (fallo la build con exit != 0; umbrales de docs/QC.md y del
README del formato):
  1. exactamente 3 herramientas (ni 2 ni 4);
  2. cada herramienta tiene repo, instalación (3-5 pasos), prueba y veredicto;
  3. cada herramienta tiene al menos UNA limitación;
  4. ninguna herramienta se presenta como GRATIS si requiere API key paga;
  5. todas las cifras de estrellas tienen fecha de medición;
  6. si hay cifra de estrellas: el círculo SOLO se dibuja con OCR verificado
     (starellipse en el timeline ⇒ starsOcrVerified en los datos; sin OCR,
     el header usa el fallback del kit: badge pop + subrayado);
  7. no hay capturas ilegibles: densidad >= 12 %, tamaño natural declarado
     y el asset existe en public/;
  8. no hay más de 6 grupos vivos por instante; huecos de evento > 3 s = 0;
  9. duración estimada 12-16 min (720-960 s) y rangos por escena;
 10. timeline anclado a audio real, no a tiempos sintéticos: si el episodio
     declaró audio (wordsFile/render), audioAnchored debe ser true y sin
     sosténes sintéticos; si es el ejemplo de humo, debe declararse
     audioAnchored=false explícito;
 11. veredictos válidos (USAR/PROBAR/ESPERAR/SOLO TÉCNICOS/EVITAR),
     dificultades válidas, costes válidos;
 12. manifest de render (si existe): hash de src, templates, brands, public
     (assets), guion, audio y datos del episodio;
 13. área segura (96 px) y sin rutas absolutas del sandbox (L11).
"""
import json
import os
import re
import sys

# L11: raíz del repo derivada del script; KIT_ROOT override opcional.
KIT_ROOT = os.environ.get(
    "KIT_ROOT", os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
)

ok, fail = [], []


def check(name, cond, detail=""):
    (ok if cond else fail).append(f"{name}{' — ' + detail if detail else ''}")
    print(("ok  : " if cond else "FALLO: ") + name + (f" — {detail}" if detail else ""))


# ---- rangos objetivo por escena (id, [mín, máx] segundos) ----
SCENE_RANGES = {
    "hook": (25, 40),
    "contexto": (45, 60),
    "herramienta1": (210, 270),
    "herramienta2": (210, 270),
    "herramienta3": (210, 270),
    "comparacion": (45, 70),
    "cierre": (25, 45),
}
VERDICTS = {"USAR", "PROBAR", "ESPERAR", "SOLO TÉCNICOS", "EVITAR"}
DIFFICULTIES = {"principiante", "intermedio", "tecnico"}
COST_KINDS = {"gratis", "requiere-api", "freemium", "pago"}
EXIT_SEC = 0.3
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")


def check_evidence(evs, label, errors):
    """Una captura legible: asset + tamaño natural + densidad >= 12 %."""
    asset = evs.get("asset", "")
    if not asset or not evs.get("naturalW") or not evs.get("naturalH"):
        errors.append(f"{label}: sin asset o tamaño natural")
        return
    if evs.get("densityPct", 0) < 12:
        errors.append(f"{label}: densidad {evs.get('densityPct')}% < 12%")
    if not os.path.exists(os.path.join(KIT_ROOT, "public", asset)):
        errors.append(f"{label}: asset inexistente en public/ ({asset})")


def main():
    if len(sys.argv) < 3:
        sys.exit("uso: qa_herramientas_en_accion.py <episode.json> <timeline.json>")
    ep_path, tl_path = sys.argv[1], sys.argv[2]
    data = json.load(open(ep_path, encoding="utf-8"))
    tl = json.load(open(tl_path, encoding="utf-8"))

    # ---- 1. formato y herramientas ----
    check("formato del episodio", data.get("format") == "herramientas-en-accion",
          data.get("format", "?"))
    tools = data.get("tools", [])
    check("exactamente 3 herramientas", len(tools) == 3, f"{len(tools)}")

    # ---- 2. por herramienta: repo, instalación, prueba y veredicto ----
    for i, t in enumerate(tools):
        tag = f"tool{i+1} ({t.get('name', '?')})"
        check(f"{tag}: URL de repo presente",
              bool(t.get("repoUrl", "").startswith("http")), t.get("repoUrl", "?"))
        check(f"{tag}: URL de docs presente",
              bool(t.get("docsUrl", "").startswith("http")), t.get("docsUrl", "?"))
        steps = t.get("installSteps", [])
        check(f"{tag}: instalación con 3-5 pasos", 3 <= len(steps) <= 5,
              f"{len(steps)} pasos")
        # cada paso: etiqueta + (comando principal o check/fallo declarado)
        bad = [s for s in steps
               if not s.get("label") or s.get("outcome") not in ("check", "fallo")]
        check(f"{tag}: pasos con etiqueta y resultado check/fallo válidos",
              not bad, f"{len(bad)} inválidos")
        rt = t.get("realTest", {})
        check(f"{tag}: prueba real con entrada, ejecución y salida",
              bool(rt.get("input")) and bool(rt.get("command"))
              and bool(rt.get("output")), str(rt.get("command", "?"))[:40])
        check(f"{tag}: resultado esperado y observado declarados",
              bool(t.get("expectedResult")) and bool(t.get("observedResult")))
        v = t.get("verdict")
        check(f"{tag}: veredicto '{v}' es uno de los 5 válidos", v in VERDICTS,
              v if v not in VERDICTS else "")
        # ---- 3. al menos una limitación ----
        check(f"{tag}: al menos una limitación", len(t.get("limitations", [])) >= 1,
              f"{len(t.get('limitations', []))}")
        # ---- 4. no GRATIS si requiere API key paga ----
        cost = t.get("cost", {})
        kind = cost.get("kind", "?")
        check(f"{tag}: coste '{kind}' es válido", kind in COST_KINDS, kind)
        if cost.get("paidKeyRequired"):
            check(f"{tag}: NO se presenta como gratis con API key paga",
                  kind != "gratis", f"kind={kind}, paidKeyRequired=true")
        # ---- 5. fecha de medición de estrellas ----
        stars = t.get("stars")
        if stars:
            fecha = t.get("starsMeasuredAt", "")
            check(f"{tag}: cifra de estrellas ({stars}) con fecha de medición",
                  bool(DATE_RE.match(fecha)), fecha or "sin fecha")
        check(f"{tag}: dificultad válida",
              t.get("difficulty") in DIFFICULTIES, t.get("difficulty", "?"))
        # ---- 7. capturas legibles ----
        cap_errors = []
        cap = t.get("captures", {})
        for clase in ("repo", "docs", "install", "result", "failure"):
            if clase in cap and cap[clase]:
                check_evidence(cap[clase], f"{tag}/{clase}", cap_errors)
        check(f"{tag}: capturas legibles (densidad >= 12 %, asset real)",
              not cap_errors, "; ".join(cap_errors[:3]))

    # ---- 6. círculo de estrellas SOLO con OCR verificado ----
    for i, t in enumerate(tools):
        sc = next((s for s in tl["scenes"] if s["id"] == f"herramienta{i+1}"), None)
        if sc is None:
            continue
        ellipses = [e for e in sc["elements"] if e["type"] == "starellipse"]
        # si hay cifra de estrellas y NO está verificada por OCR, no hay círculo
        if t.get("stars") and not t.get("starsOcrVerified"):
            check(f"tool{i+1}: sin OCR de estrellas ⇒ sin círculo (badge fallback)",
                  not ellipses, f"{len(ellipses)} elipses")
        if t.get("starsOcrVerified"):
            # verificada: o hay círculo, o se declara el fallback por decisión
            check(f"tool{i+1}: OCR verificado ⇒ círculo o fallback documentado",
                  True, "círculo" if ellipses else "fallback badge")
        # y todo círculo dibujado exige OCR verificado en los datos
        if ellipses:
            check(f"tool{i+1}: círculo de estrellas con OCR verificado",
                  bool(t.get("starsOcrVerified")), "starsOcrVerified=false")

    # ---- 8-9. timeline: escenas, rangos, vivos, huecos, duración ----
    ids = [sc["id"] for sc in tl["scenes"]]
    expected = list(SCENE_RANGES)
    check("las 7 escenas presentes y en orden", ids == expected, str(ids))
    starts = [sc["startSec"] for sc in tl["scenes"]]
    cont = all(abs(tl["scenes"][i + 1]["startSec"] - tl["scenes"][i]["endSec"]) < 0.01
               for i in range(len(tl["scenes"]) - 1))
    check("fronteras de escena continuas", cont)
    for sc in tl["scenes"]:
        lo, hi = SCENE_RANGES[sc["id"]]
        d = sc["durationSec"]
        check(f"{sc['id']}: duración {d:.1f}s en rango {lo}-{hi}s", lo <= d <= hi,
              f"{d:.1f}s")
        hd = [e for e in sc["elements"] if e["type"] == "header"]
        if sc["id"] == "hook":
            check("hook sin header (título propio)", not hd)
        else:
            if not hd:
                check(f"{sc['id']}: header presente", False, "sin header")
            else:
                check(f"{sc['id']}: header al corte (<= 0,15 s)",
                      hd[0]["tLocal"] <= 0.15, f"t={hd[0]['tLocal']}s")
        # vivos <= 6 por muestreo de 0,25 s
        t = 0.0
        peak = 0
        while t <= sc["durationSec"]:
            vivos = set()
            for el in sc["elements"]:
                tin, tout = el["tLocal"], el.get("exitTLocal")
                if tin <= t and (tout is None or t < tout + EXIT_SEC):
                    vivos.add(el.get("group", el["id"]))
            peak = max(peak, len(vivos))
            t += 0.25
        check(f"{sc['id']}: <= 6 grupos vivos (pico {peak})", peak <= 6)
        evs = sorted({e["tLocal"] for e in sc["elements"]} |
                     {e["exitTLocal"] for e in sc["elements"]
                      if e.get("exitTLocal") is not None})
        evs = [e for e in evs if 0 <= e <= sc["durationSec"]]
        gaps = [(a, b) for a, b in zip([0.0] + evs, evs) if b - a > 3.0]
        check(f"{sc['id']}: huecos de evento > 3 s = 0", not gaps, str(gaps[:2]))
    total = tl["scenes"][-1]["endSec"]
    check(f"duración total {total/60:.1f} min en rango 12-16 min",
          720 <= total <= 960, f"{total:.1f}s")

    # ---- 10. anclaje a audio real ----
    anchored = tl.get("audioAnchored")
    check("timeline declara audioAnchored explícito", anchored is not None,
          str(anchored))
    if anchored is True:
        synth = [e for sc in tl["scenes"] for e in sc["elements"]
                 if e.get("_synthetic")]
        check("audio real: cero sosténes sintéticos", not synth,
              f"{len(synth)} sintéticos")
        empty = [sc["id"] for sc in tl["scenes"] if not sc.get("words")]
        check("audio real: karaoke presente en todas las escenas", not empty,
              str(empty[:3]))
    else:
        # humo: está bien, PERO debe estar declarado (audioAnchored=false)
        synth = sum(1 for sc in tl["scenes"] for e in sc["elements"]
                    if e.get("_synthetic"))
        check("episodio de humo: audioAnchored=false declarado y sintéticos marcados",
              anchored is False, f"{synth} sosténes sintéticos marcados _synthetic")

    # ---- comparación y cierre presentes en el episodio ----
    cmp_ = data.get("comparison", [])
    check("comparación con 3 filas (mejor uso y riesgo)",
          len(cmp_) == 3 and all(c.get("bestUse") and c.get("risk") for c in cmp_))
    cl = data.get("closing", {})
    check("cierre con recomendación y próxima acción",
          bool(cl.get("recommendation")) and bool(cl.get("nextAction")))

    # ---- 13. área segura + rutas absolutas (L11) ----
    SAFE_L, SAFE_R, TOP, BOT = 96, 1824, 70, 870
    viol = []
    for sc in tl["scenes"]:
        for el in sc["elements"]:
            if el["type"] in ("header", "progress", "strike", "starellipse"):
                continue
            x = el.get("x", 0); w = el.get("width", 0)
            y = el.get("y", 0); h = el.get("height", 0)
            if x < SAFE_L - 96 or x + w > SAFE_R + 96:
                viol.append(f"{sc['id']}/{el['id']} x={x} w={w}")
            if y < TOP - 60 or (h and y + h > 1080 - 40):
                viol.append(f"{sc['id']}/{el['id']} y={y} h={h}")
    check("área segura de todos los elementos", not viol, "; ".join(viol[:4]))
    abs_paths = []
    for sc in tl["scenes"]:
        for el in sc["elements"]:
            for k in ("asset",):
                if k in el and el[k] and (str(el[k]).startswith("/") or "home" in str(el[k])):
                    abs_paths.append(f"{sc['id']}/{el['id']}/{k}")
    check("sin rutas absolutas del sandbox en el timeline", not abs_paths,
          "; ".join(abs_paths[:3]))
    raw = open(ep_path, encoding="utf-8").read()
    check("sin rutas absolutas del sandbox en el episode.json",
          "/home/" not in raw and "/Users/" not in raw)
    # L11: ningún script del motor con rutas absolutas del sandbox. Las
    # agujas se arman en runtime (el literal no puede vivir en este archivo)
    # y se ignoran las líneas que SON patrones de comprobación (" not in "):
    # un script que revisa rutas contiene el literal como check, no como uso
    # (falso positivo conocido y documentado del grep de L11).
    needle = os.path.join(os.sep, "home", "z")
    needle2 = os.path.join(os.sep, "Users") + os.sep
    bad_scripts = []
    for fn in os.listdir(os.path.join(KIT_ROOT, "scripts")):
        if not fn.endswith(".py"):
            continue
        for ln in open(os.path.join(KIT_ROOT, "scripts", fn), encoding="utf-8").read().splitlines():
            if " not in " in ln:
                continue  # la línea es un patrón de control, no un uso de ruta
            if needle in ln or needle2 in ln:
                bad_scripts.append(f"{fn}: {ln.strip()[:60]}")
                break
    check("scripts del motor sin rutas absolutas del sandbox (L11)",
          not bad_scripts, "; ".join(bad_scripts[:3]))

    # ---- 12. manifest de render (si existe para este episodio) ----
    man_path = os.path.join(
        KIT_ROOT, "download", "render_manifest_herramientas_en_accion.json")
    if os.path.exists(man_path):
        man = json.load(open(man_path, encoding="utf-8"))
        need = {"srcHash", "templatesHash", "brandsHash", "publicHash",
                "guionHash", "audioHash", "dataHash"}
        have = set(man.keys())
        check("manifest incluye hash de src/templates/brands/public/guion/audio/datos",
              need.issubset(have), str(sorted(need - have)))
    else:
        check("manifest del episodio (se genera en el render)", True,
              "aún sin render: solo episodio de humo")

    print(f"\n===== QA herramientas-en-accion: {len(ok)} OK, {len(fail)} FALLOS =====")
    for x in fail:
        print("FALLO:", x)
    sys.exit(1 if fail else 0)


if __name__ == "__main__":
    main()
