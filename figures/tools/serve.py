"""figures/ 폴더를 http://127.0.0.1:8766/ 으로 띄운다. render.html이 PUT으로 보낸 SVG를 figures/.out/에 저장한다.

실행(저장소 루트에서): python figures/tools/serve.py
"""
import http.server
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # figures/
OUT = os.path.join(ROOT, ".out")


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def do_PUT(self):
        rel = self.path.split("?")[0].lstrip("/")
        if not rel.startswith(".out/") or not rel.endswith(".svg") or ".." in rel:
            self.send_response(400)
            self.end_headers()
            return
        dest = os.path.join(ROOT, *rel.split("/"))
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        with open(dest, "wb") as f:
            f.write(self.rfile.read(int(self.headers["Content-Length"])))
        self.send_response(201)
        self.end_headers()


if __name__ == "__main__":
    print("serving", ROOT, "at http://127.0.0.1:8766/tools/render.html")
    http.server.ThreadingHTTPServer(("127.0.0.1", 8766), Handler).serve_forever()
