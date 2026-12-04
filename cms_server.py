"""Local-only tag editor server. Run: python3 cms_server.py"""

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json
import os
import tempfile

ROOT = Path(__file__).resolve().parent
PORT = 8765
TAGS = {"ux-design", "creative-technology", "physical-ai", "web-development", "research"}
TAG_GROUPS = {"projects", "research", "activities"}


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_POST(self):
        if self.path != "/api/tags" or self.headers.get("Content-Type") != "application/json":
            self.send_error(404)
            return
        if self.headers.get("Origin") not in (None, f"http://127.0.0.1:{PORT}", f"http://localhost:{PORT}"):
            self.send_error(403)
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length < 50_000:
                raise ValueError("Invalid payload size")
            mapping = json.loads(self.rfile.read(length))
            if not isinstance(mapping, dict) or len(mapping) > 100:
                raise ValueError("Invalid tag mapping")
            for key, values in mapping.items():
                if not isinstance(key, str) or len(key) > 200 or any(ord(c) < 32 for c in key):
                    raise ValueError("Invalid entry key")
                if key.split(":", 1)[0] not in TAG_GROUPS or ":" not in key:
                    raise ValueError("Invalid tag group")
                if not isinstance(values, list) or len(values) > 5 or len(values) != len(set(values)) or any(value not in TAGS for value in values):
                    raise ValueError("Invalid tags")
        except (ValueError, TypeError, json.JSONDecodeError) as error:
            self.send_error(400, str(error))
            return

        content = "// Edit tags through cms.html. This file is shared by the public CV and PDF export.\n"
        content += "window.CV_TAGS = " + json.dumps(mapping, ensure_ascii=False, indent=2) + ";\n"
        fd, temp_name = tempfile.mkstemp(prefix=".cv-tags-", suffix=".js", dir=ROOT)
        try:
            with os.fdopen(fd, "w", encoding="utf-8") as output:
                output.write(content)
            os.replace(temp_name, ROOT / "cv-tags.js")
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
    print(f"CV CMS: http://127.0.0.1:{PORT}/cms.html", flush=True)
    server.serve_forever()
