"""Local-only content editor server. Run: python3 cms_server.py"""

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json
import os
import tempfile

ROOT = Path(__file__).resolve().parent
PORT = 8765
TAGS = {"ux-design", "creative-technology", "physical-ai", "web-development", "research"}
TAG_GROUPS = {"projects", "research"}


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_POST(self):
        if self.path not in ("/api/tags", "/api/about-order") or self.headers.get("Content-Type", "").split(";", 1)[0] != "application/json":
            self.send_error(404)
            return
        if self.headers.get("Origin") not in (None, f"http://127.0.0.1:{PORT}", f"http://localhost:{PORT}"):
            self.send_error(403)
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length < 50_000:
                raise ValueError("Invalid payload size")
            payload = json.loads(self.rfile.read(length))
            if self.path == "/api/tags":
                if not isinstance(payload, dict) or len(payload) > 100:
                    raise ValueError("Invalid tag mapping")
                for key, values in payload.items():
                    if not isinstance(key, str) or len(key) > 200 or any(ord(c) < 32 for c in key):
                        raise ValueError("Invalid entry key")
                    if key.split(":", 1)[0] not in TAG_GROUPS or ":" not in key:
                        raise ValueError("Invalid tag group")
                    if not isinstance(values, list) or len(values) > 5 or len(values) != len(set(values)) or any(value not in TAGS for value in values):
                        raise ValueError("Invalid tags")
            else:
                expected = {int(path.stem[6:]) for path in (ROOT / "assets" / "about").glob("photo-*.jpg") if path.stem[6:].isdigit()}
                if not isinstance(payload, list) or len(payload) != len(expected) or any(type(value) is not int for value in payload) or set(payload) != expected:
                    raise ValueError("Photo order must include each photo exactly once")
        except (ValueError, TypeError, json.JSONDecodeError) as error:
            self.send_error(400, str(error))
            return

        if self.path == "/api/tags":
            content = "// Edit tags through cms.html. This file is shared by the public CV and PDF export.\n"
            content += "window.CV_TAGS = " + json.dumps(payload, ensure_ascii=False, indent=2) + ";\n"
            filename, prefix = "cv-tags.js", ".cv-tags-"
        else:
            content = "// Photo order saved by the local CMS. Keep every About photo ID exactly once.\n"
            content += "window.ABOUT_PHOTO_ORDER = " + json.dumps(payload, indent=2) + ";\n"
            filename, prefix = "about-order.js", ".about-order-"
        fd, temp_name = tempfile.mkstemp(prefix=prefix, suffix=".js", dir=ROOT)
        try:
            with os.fdopen(fd, "w", encoding="utf-8") as output:
                output.write(content)
            os.replace(temp_name, ROOT / filename)
        finally:
            if os.path.exists(temp_name):
                os.unlink(temp_name)
        payload = b'{"saved":true}'
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    print(f"Content CMS: http://127.0.0.1:{PORT}/cms.html", flush=True)
    server.serve_forever()
