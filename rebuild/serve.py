"""Serve only the built app on loopback. Never log requests or query strings."""
import mimetypes
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent/"dist"
FILES = {"/"+p.name:p for p in ROOT.iterdir() if p.suffix in {".js",".css",".html",".svg",".json",".woff2",".txt"}}
FILES["/"] = ROOT/"index.html"


class App(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        path = FILES.get(self.path)
        if not path:
            self.send_error(404)
            return
        mime = {".js":"text/javascript", ".svg":"image/svg+xml", ".woff2":"font/woff2"}.get(path.suffix) or mimetypes.guess_type(path)[0]
        zipped = path.suffix == ".json" and "gzip" in self.headers.get("Accept-Encoding", "")
        body = (path.with_suffix(".json.gz") if zipped else path).read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", mime if path.suffix == ".woff2" else mime+"; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Security-Policy", "default-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'; frame-ancestors 'none'")
        self.send_header("Vary", "Accept-Encoding")
        if zipped:
            self.send_header("Content-Encoding", "gzip")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv)>1 else 5197
    server = ThreadingHTTPServer(("127.0.0.1", port), App)
    print(f"http://127.0.0.1:{port}/",flush=True)
    server.serve_forever()
