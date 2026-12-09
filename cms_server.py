"""Local-only content editor server. Run: python3 cms_server.py"""

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json
import os
import tempfile
import re
import ssl
from urllib.parse import urlencode
from urllib.request import Request, urlopen

try:
    import certifi
except ImportError:
    certifi = None

ROOT = Path(__file__).resolve().parent
PORT = 8765
TAGS = {"ux-design", "creative-technology", "physical-ai", "web-development", "research"}
TAG_GROUPS = {"projects", "research"}
CAPTIONS_FILE = ROOT / "project-echo-captions.js"


def saved_captions():
    if not CAPTIONS_FILE.exists():
        return {}
    content = CAPTIONS_FILE.read_text(encoding="utf-8")
    prefix = "window.PROJECT_ECHO_CAPTIONS = "
    if not content.startswith(prefix):
        return {}
    return json.loads(content[len(prefix):].strip().removesuffix(";"))


def translate_comment(comment):
    query = urlencode({"client": "gtx", "sl": "ko", "tl": "en", "dt": "t", "q": comment})
    request = Request(f"https://translate.googleapis.com/translate_a/single?{query}", headers={"User-Agent": "Mozilla/5.0"})
    context = ssl.create_default_context(cafile=certifi.where()) if certifi else ssl.create_default_context()
    with urlopen(request, timeout=12, context=context) as response:
        result = json.load(response)
    translation = "".join(segment[0] for segment in result[0] if segment and segment[0]).strip()
    if not translation or re.search(r"[가-힣]", translation):
        raise ValueError("한국어 코멘트를 영어로 번역하지 못했습니다.")
    return translation


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def send_json(self, status, data):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        if self.path not in ("/api/tags", "/api/about-order", "/api/project-echo-captions") or self.headers.get("Content-Type", "").split(";", 1)[0] != "application/json":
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
            elif self.path == "/api/about-order":
                expected = {int(path.stem[6:]) for path in (ROOT / "assets" / "about").glob("photo-*.jpg") if path.stem[6:].isdigit()}
                if not isinstance(payload, list) or len(payload) != len(expected) or any(type(value) is not int for value in payload) or set(payload) != expected:
                    raise ValueError("Photo order must include each photo exactly once")
            else:
                expected = {path.name for path in (ROOT / "assets" / "echo" / "project-echo-gallery").glob("gallery-*.jpg")}
                expected.add("project-echo-world-montage.jpg")
                if not isinstance(payload, dict) or set(payload) != expected or any(not isinstance(value, str) or len(value) > 500 for value in payload.values()):
                    raise ValueError("Provide one comment field for each Project ECHO image")
        except (ValueError, TypeError, json.JSONDecodeError) as error:
            self.send_error(400, str(error))
            return

        if self.path == "/api/project-echo-captions":
            previous = saved_captions()
            captions = {}
            try:
                for filename, source in payload.items():
                    source = source.strip()
                    if not source:
                        continue
                    if previous.get(filename, {}).get("source") == source:
                        english = previous[filename]["english"]
                    elif re.search(r"[가-힣]", source):
                        english = translate_comment(source)
                    else:
                        english = source
                    captions[filename] = {"source": source, "english": english}
            except Exception:
                self.send_json(502, {"error": "한국어 번역에 실패했습니다. 인터넷 연결을 확인하거나 영어로 입력해 주세요. 저장된 코멘트는 그대로입니다."})
                return
            content = "window.PROJECT_ECHO_CAPTIONS = " + json.dumps(captions, ensure_ascii=False, indent=2) + ";\n"
            filename, prefix = "project-echo-captions.js", ".project-echo-captions-"
        elif self.path == "/api/tags":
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
        self.send_json(200, {"saved": True, **({"captions": captions} if self.path == "/api/project-echo-captions" else {})})


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    print(f"Content CMS: http://127.0.0.1:{PORT}/cms.html", flush=True)
    server.serve_forever()
