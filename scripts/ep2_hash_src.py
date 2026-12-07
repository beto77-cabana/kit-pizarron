#!/usr/bin/env python3
"""Hash de procedencia del proyecto Remotion.
  tree     → SHA-256 de todo el árbol src (rutas+contenido)
  timeline → SHA-256 del timeline del episodio
  assets   → SHA-256 del árbol public/ (fuentes + capturas del episodio)
El montaje compara estos hashes con los del manifest antes de concatenar.

Rutas relativas a KIT_ROOT (LECCIONES L11): KIT_ROOT es la carpeta raíz del
repo (la que contiene package.json). Se resuelve en este orden:
  1. env KIT_ROOT (para apuntar a otro checkout);
  2. env EP_ROOT (compatibilidad con las corridas viejas, ya deprecado);
  3. si no hay env: la carpeta padre del directorio de este script
     (scripts/ vive en la raíz del repo, así que ../ es la raíz).
Nunca se escriben rutas absolutas del sandbox dentro de un script.
"""
import hashlib
import os
import sys

# L11: la raíz del proyecto se deriva del propio script (o de KIT_ROOT del
# entorno); jamás una ruta absoluta fija del workspace.
KIT_ROOT = os.environ.get(
    "KIT_ROOT",
    os.environ.get("EP_ROOT", os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),
)

# Episodio de referencia (el que usa el manifest/montaje del kit). Un
# episodio nuevo puede sobreescribirlo con EP_ID.
EP_ID = os.environ.get("EP_ID", "ep2")

ROOT = os.path.join(KIT_ROOT, "src")
TIMELINE_RELPATH = os.environ.get("TIMELINE", "episodes/" + EP_ID + "/timeline.json")
TIMELINE = os.path.join(KIT_ROOT, TIMELINE_RELPATH)
PUB = os.path.join(KIT_ROOT, "public")


def tree_hash():
    h = hashlib.sha256()
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames.sort()
        for fn in sorted(filenames):
            p = os.path.join(dirpath, fn)
            h.update(os.path.relpath(p, ROOT).encode())
            h.update(hashlib.sha256(open(p, "rb").read()).digest())
    return h.hexdigest()


def timeline_hash():
    return hashlib.sha256(open(TIMELINE, "rb").read()).hexdigest()


def assets_hash():
    """v6/kit: hash del árbol public/ (fuentes + capturas del episodio)."""
    h = hashlib.sha256()
    for dirpath, dirnames, filenames in os.walk(PUB):
        dirnames.sort()
        for fn in sorted(filenames):
            fp = os.path.join(dirpath, fn)
            h.update(os.path.relpath(fp, PUB).encode())
            h.update(hashlib.sha256(open(fp, "rb").read()).digest())
    return h.hexdigest()


if __name__ == "__main__":
    what = sys.argv[1] if len(sys.argv) > 1 else "tree"
    if what not in ("tree", "timeline", "assets"):
        sys.exit("uso: ep2_hash_src.py tree|timeline|assets")
    print(tree_hash() if what == "tree" else (timeline_hash() if what == "timeline" else assets_hash()))
