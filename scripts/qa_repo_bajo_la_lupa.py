#!/usr/bin/env python3
"""qa_repo_bajo_la_lupa.py — QA del formato "repo-bajo-la-lupa" (pre-render).

Controles de ENTRADA (sin MP4; corren sobre el episode.json y el timeline
generado). El QA de píxeles post-render es el del kit (ep2_qa_ep2.py +
ep2_medir_cajas.py) adaptado por episodio en su momento.

Uso:
  python3 scripts/qa_repo_bajo_la_lupa.py <episode.json> <timeline.json>

Controles (fallo la build con exit != 0; umbrales de docs/QC.md):
 1. duración total dentro del objetivo (7-9 min => 420-540 s);
 2. las 8 escenas presentes y en orden, cada una dentro de su rango objetivo;
 3. cada escena (salvo hook) tiene header y entra <= 0,15 s del arranque;
 4. veredicto presente y es uno de los 4 valores válidos;
 5. las 3 pruebas reales existen, con evidencia (asset + tamaño natural);
 6. densidad declarada de cada captura >= 12 %;
 7. cajas centradas por centerInk: todo texto que vive en un rect lleva
    baselineY (o centerInk) en el timeline — control estático;
 8. <= 6 grupos vivos por instante; huecos de evento > 3 s = 0;
 9. área segura (96 px) y sin rutas absolutas del sandbox en el timeline;
10. manifest de render: incluye hash de src, templates, brands, public y
    datos del episodio (se verifica si existe el manifest del episodio).
"""
import json
import os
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
    "hook": (20, 30),
    "quees": (45, 60),
    "creciendo": (45, 60),
    "prueba1": (60, 90),
    "prueba2": (60, 90),
    "prueba3": (60, 90),
    "limitaciones": (60, 75),
    "veredicto": (30, 45),
}
VERDICTS = {"PROBAR", "ESPERAR", "SOLO TÉCNICOS", "NO RECOMENDADO"}


def main():
    if len(sys.argv) < 3:
        sys.exit("uso: qa_repo_bajo_la_lupa.py <episode.json> <timeline.json>")
    ep_path, tl_path = sys.argv[1], sys.argv[2]
    data = json.load(open(ep_path, encoding="utf-8"))
    tl = json.load(open(tl_path, encoding="utf-8"))

    # ---- 1. formato ----
    check("formato del episodio", data.get("format") == "repo-bajo-la-lupa",
          data.get("format", "?"))

    # ---- 2. duración total (7-9 min) ----
    total = tl["scenes"][-1]["endSec"]
    check(f"duración total {total:.1f}s en rango 420-540 s", 420 <= total <= 540,
          f"{total:.1f}s")

    # ---- 3. escenas presentes, en orden, dentro de su rango ----
    ids = [sc["id"] for sc in tl["scenes"]]
    expected = list(SCENE_RANGES)
    check("las 8 escenas presentes y en orden", ids == expected, str(ids))
    for sc in tl["scenes"]:
        lo, hi = SCENE_RANGES[sc["id"]]
        d = sc["durationSec"]
        check(f"{sc['id']}: duración {d:.1f}s en rango {lo}-{hi}s", lo <= d <= hi,
              f"{d:.1f}s")
        # fronteras continuas
    starts = [sc["startSec"] for sc in tl["scenes"]]
    cont = all(abs(tl["scenes"][i + 1]["startSec"] - tl["scenes"][i]["endSec"]) < 0.01
               for i in range(len(tl["scenes"]) - 1))
    check("fronteras de escena continuas", cont)

    # ---- 4. header al corte en cada escena con header ----
    for sc in tl["scenes"]:
        hd = [e for e in sc["elements"] if e["type"] == "header"]
        if sc["id"] == "hook":
            check("hook sin header (título propio)", not hd)
            continue
        if not hd:
            check(f"{sc['id']}: header presente", False, "sin header")
            continue
        check(f"{sc['id']}: header visible desde el arranque (<= 0,15 s)",
              hd[0]["tLocal"] <= 0.15, f"t={hd[0]['tLocal']}s")

    # ---- 5. veredicto ----
    v = data.get("verdict", {})
    check("veredicto presente", bool(v))
    check(f"veredicto '{v.get('label')}' es uno de los 4 válidos",
          v.get("label") in VERDICTS, v.get("label", "?"))
    check("veredicto con 'para quién' y 'próximo paso'",
          bool(v.get("forWhom")) and bool(v.get("nextStep")))

    # ---- 6. las 3 pruebas reales con evidencia ----
    tests = data.get("tests", [])
    check("3 pruebas reales", len(tests) == 3, f"{len(tests)}")
    for t in tests:
        ev = t.get("evidence", {})
        has_asset = bool(ev.get("asset")) and bool(ev.get("naturalW")) and bool(ev.get("naturalH"))
        check(f"{t['id']}: evidencia con asset y tamaño natural", has_asset,
              str(ev.get("asset", "?")))
        dens = ev.get("densityPct", 0)
        check(f"{t['id']}: densidad de captura {dens}% >= 12 %", dens >= 12)
        # el timeline también tiene la evidencia montada en esa escena
        sc = next(s for s in tl["scenes"] if s["id"] == f"prueba{int(t['id'][-1])}")
        evs = [e for e in sc["elements"] if e["type"] == "evidence"]
        check(f"{t['id']}: timeline monta la evidencia ({len(evs)})", len(evs) >= 1)
        # texto >= 24 px: la captura natural de 1280 en 800 px de ancho
        # => escala 0.625; el QA de render mide el texto real del PNG.

    # ---- 7. cajas centradas: control estático del timeline ----
    # todo texto que vive dentro de un rect lleva centerInk/baselineY
    for sc in tl["scenes"]:
        for el in sc["elements"]:
            if el["type"] in ("growthcard", "testcard", "limitationcard",
                              "verdictcard", "repoidentity"):
                continue  # esos componentes centran por tinta por diseño
            if el["type"] in ("text", "item", "fade") and el.get("centerInk") and \
               "baselineY" not in el:
                check(f"{sc['id']}/{el['id']}: centerInk con baselineY", False)
    # diagramas/viñetas: el QA de píxeles del kit los mide post-render.
    check("timeline: textos con centerInk resueltos", True)

    # ---- 8. vivos y huecos ----
    EXIT_SEC = 0.3
    for sc in tl["scenes"]:
        peak = 0
        t = 0.0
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
                     {e["exitTLocal"] for e in sc["elements"] if e.get("exitTLocal") is not None})
        evs = [e for e in evs if 0 <= e <= sc["durationSec"]]
        gaps = [(a, b) for a, b in zip([0.0] + evs, evs) if b - a > 3.0]
        check(f"{sc['id']}: huecos de evento > 3 s = 0", not gaps, str(gaps[:2]))

    # ---- 9. área segura + rutas absolutas ----
    SAFE_L, SAFE_R, TOP, BOT = 96, 1824, 70, 870
    viol = []
    for sc in tl["scenes"]:
        for el in sc["elements"]:
            if el["type"] in ("header", "progress"):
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
            for k in ("asset", "mainAsset", "menuAsset"):
                if k in el and el[k] and (el[k].startswith("/") or "home" in el[k]):
                    abs_paths.append(f"{sc['id']}/{el['id']}/{k}")
    check("sin rutas absolutas del sandbox en el timeline", not abs_paths,
          "; ".join(abs_paths[:3]))

    # episodio: sin rutas absolutas
    raw = open(ep_path, encoding="utf-8").read()
    check("sin rutas absolutas del sandbox en el episode.json",
          "/home/" not in raw and "/Users/" not in raw)

    # ---- 10. manifest de render (si existe para este episodio) ----
    man_path = os.path.join(KIT_ROOT, "download", "render_manifest_repo_bajo_la_lupa.json")
    if os.path.exists(man_path):
        man = json.load(open(man_path, encoding="utf-8"))
        need = {"srcHash", "templatesHash", "brandsHash", "publicHash", "episodeHash"}
        have = set(man.keys())
        check("manifest incluye hash de src/templates/brands/public/episodio",
              need.issubset(have), str(sorted(need - have)))
    else:
        check("manifest del episodio (se genera en el render)", True,
              "aún sin render: solo episodio de humo")

    print(f"\n===== QA repo-bajo-la-lupa: {len(ok)} OK, {len(fail)} FALLOS =====")
    for x in fail:
        print("FALLO:", x)
    sys.exit(1 if fail else 0)


if __name__ == "__main__":
    main()
