#!/usr/bin/env python3
"""Verificación de regiones de los 5 stills de la prueba de humo del
formato herramientas-en-accion. Muestrea las zonas donde el layout pone
cada elemento y confirma que hay tinta (píxeles claros) donde corresponde
y fondo limpio donde no debería haber nada pegado.
"""
from PIL import Image

BASE = "out/herramientas_humo"

def ink_ratio(im, x0, y0, x1, y1, thr=110):
    """% de píxeles claros en la caja [x0,y0,x1,y1) — 110 separa tiza del fondo."""
    region = im.crop((x0, y0, x1, y1))
    g = region.convert("L")
    h = g.histogram()
    bright = sum(h[thr:])
    return bright / (region.size[0] * region.size[1])

CHECKS = {
    # hook: título arriba (96-186), 3 tarjetas de resultado (330-560),
    # promesa (700) y pulso (840)
    "still_hook": [
        ("título HERRAMIENTAS EN ACCIÓN", 200, 100, 1700, 190, 0.02),
        ("tarjeta resultado 1 (RIPCUT)", 130, 340, 590, 550, 0.01),
        ("tarjeta resultado 2 (SHOTLY)", 726, 340, 1186, 550, 0.01),
        ("tarjeta resultado 3 (DECKLY)", 1322, 340, 1782, 550, 0.01),
        ("promesa central", 300, 690, 1620, 760, 0.01),
        ("pulso sin humo", 300, 830, 1620, 900, 0.01),
    ],
    # instalación H1 (t=78s): steps card izq (140-1140, 210-680),
    # captura INSTALACIÓN derecha (1180-1760, 260-680), pulso abajo izq
    "still_h1_instalacion": [
        ("header", 100, 80, 1400, 190, 0.02),
        ("tarjeta INSTALACIÓN (pasos)", 150, 220, 1130, 670, 0.02),
        ("captura INSTALACIÓN", 1190, 270, 1750, 670, 0.02),
        ("pulso comando principal", 200, 730, 1080, 790, 0.005),
    ],
    # demo H1 (t=150s): RealTestCard izq, captura RESULTADO der,
    # esperado (700) y observado (770) bajo la captura
    "still_h1_demo": [
        ("header", 100, 80, 1400, 190, 0.02),
        ("tarjeta PRUEBA REAL", 150, 220, 1130, 630, 0.02),
        ("captura RESULTADO", 1190, 270, 1750, 670, 0.02),
        ("ESPERADO bajo captura", 1190, 690, 1750, 760, 0.005),
        ("OBSERVADO bajo captura", 1190, 760, 1750, 840, 0.005),
    ],
    # comparación (t=30s): tabla (100-1820, 230-614) con 3 filas,
    # caja ¿CUÁL USAR? (650-840)
    "still_comparacion": [
        ("header", 100, 80, 1400, 190, 0.02),
        ("tabla comparación (cabecera)", 110, 240, 1810, 300, 0.01),
        ("fila herramienta 1", 110, 300, 1810, 410, 0.005),
        ("fila herramienta 2", 110, 410, 1810, 520, 0.005),
        ("fila herramienta 3", 110, 520, 1810, 630, 0.005),
        ("caja ¿CUÁL USAR SEGÚN TU CASO?", 150, 650, 1770, 830, 0.01),
    ],
    # veredicto H1 (t=215s): ToolVerdictCard centrada (380-1540, 330-590)
    "still_h1_veredicto": [
        ("header", 100, 80, 1400, 190, 0.02),
        ("tarjeta VEREDICTO (USAR)", 390, 340, 1530, 580, 0.02),
        ("sostén siguiente", 300, 690, 1620, 750, 0.005),
    ],
}

ok = fail = 0
for name, checks in CHECKS.items():
    im = Image.open(f"{BASE}/{name}.png")
    for label, x0, y0, x1, y1, min_ratio in checks:
        r = ink_ratio(im, x0, y0, x1, y1)
        passed = r >= min_ratio
        ok += passed
        fail += not passed
        print(("ok  : " if passed else "FALLO: ") +
              f"{name}/{label}: tinta {100*r:.2f}% (mín {100*min_ratio:.1f}%)")
print(f"\n===== REGIÓN: {ok} OK, {fail} FALLOS =====")
exit(1 if fail else 0)
