#!/usr/bin/env python3
"""Servidor local para probar una exportacion Web de Godot.

Uso:
    python tools/serve.py                 # sirve build/web en http://127.0.0.1:8060/
    python tools/serve.py --port 8060 --dir build/web --coop   # con COOP/COEP (solo si exportas CON hilos)

- Tipos MIME correctos: .wasm = application/wasm, .pck = application/octet-stream, .js, .json...
- Cache-Control: no-cache (para ver siempre la ultima exportacion).
- Sin hilos no hacen falta COOP/COEP; con hilos usa --coop.
- Sirve en 127.0.0.1 (localhost cuenta como contexto seguro). Para cerrar: Ctrl+C.
"""
import argparse, os, sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

class Handler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map,
        ".wasm": "application/wasm", ".pck": "application/octet-stream",
        ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json",
        ".html": "text/html; charset=utf-8", ".png": "image/png", ".svg": "image/svg+xml",
        ".ico": "image/x-icon", "": "application/octet-stream"}
    coop = False

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        if self.coop:
            self.send_header("Cross-Origin-Opener-Policy", "same-origin")
            self.send_header("Cross-Origin-Embedder-Policy", "require-corp")
            self.send_header("Cross-Origin-Resource-Policy", "cross-origin")
        super().end_headers()

def main():
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=8060)
    ap.add_argument("--dir", default=os.path.join(root, "build", "web"))
    ap.add_argument("--coop", action="store_true", help="cabeceras COOP/COEP (export con hilos)")
    a = ap.parse_args()
    Handler.coop = a.coop
    d = os.path.abspath(a.dir)
    if not os.path.isdir(d):
        sys.exit(f"No existe {d}: exporta primero.")
    h = lambda *args, **kw: Handler(*args, directory=d, **kw)
    srv = ThreadingHTTPServer(("127.0.0.1", a.port), h)
    print(f"Sirviendo {d} en http://127.0.0.1:{a.port}/index.html  (Ctrl+C para cerrar)")
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass

if __name__ == "__main__":
    main()
