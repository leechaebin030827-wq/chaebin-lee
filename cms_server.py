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
DESIGN_RANGES = {
    "titleTopGap": (0, 180), "cvTitleTopGap": (0, 180),
    "titleSize": (18, 90), "titleTracking": (-4, 8),
    "summarySize": (10, 32), "summaryTracking": (-2, 5),
    "summaryLeading": (1, 2.5),
    "titleSummaryGap": (0, 240), "relatedTopGap": (0, 240),
    "mediaTopGap": (0, 240), "storyTopGap": (0, 240),
    "detailsTopGap": (0, 240), "figureTopGap": (0, 160),
    "figureCaptionGap": (0, 80),
    "headingSize": (12, 48), "headingTracking": (-2, 5),
    "headingGap": (0, 64), "bodySize": (10, 32),
    "bodyTracking": (-2, 5), "bodyLeading": (1, 2.5),
    "paragraphGap": (0, 80), "sectionGap": (0, 180),
    "relatedHeadingSize": (8, 32), "relatedGap": (0, 120),
    "relatedItemSize": (8, 32), "relatedItemGap": (0, 80),
    "detailsGap": (0, 60), "detailsHeadingSize": (8, 36),
    "detailsItemGap": (0, 100), "detailsLabelSize": (8, 32),
    "detailsValueSize": (8, 32), "detailsLabelValueGap": (0, 60),
    "detailsValueLeading": (1, 2.5),
    "aboutTitleSize": (14, 72), "aboutTitleTracking": (-4, 8),
    "aboutBioSize": (11, 32), "aboutBioWidth": (20, 100), "aboutBioTracking": (-2, 5),
    "aboutBioLeading": (1, 2.5), "aboutTitleBioGap": (0, 100),
    "aboutParagraphGap": (0, 80), "aboutLinksSize": (8, 24), "aboutLinksGap": (0, 100),
    "worksRowSize": (12, 48), "worksRowTracking": (-2, 5),
    "worksRowLeading": (1, 2.5), "worksRowGap": (0, 60),
    "worksBottomGap": (0, 200),
    "worksDetailSize": (10, 32), "worksDetailTracking": (-2, 5),
    "worksDetailLeading": (1, 2.5), "worksDetailGap": (0, 60),
    "cvTitleSize": (14, 70), "cvIntroSize": (11, 36), "cvIntroGap": (0, 100),
    "cvTagSize": (8, 28), "cvGroupSize": (10, 36),
    "cvEntryTitleSize": (10, 32), "cvBodySize": (9, 28),
    "cvBodyTracking": (-2, 5), "cvBodyLeading": (1, 2.5),
    "cvEntryGap": (0, 100), "cvGroupGap": (0, 180),
}
CAPTION_FILES = {
    "/api/project-echo-captions": ("project-echo-captions.js", "window.PROJECT_ECHO_CAPTIONS = "),
    "/api/about-captions": ("about-captions.js", "window.ABOUT_PHOTO_CAPTIONS = "),
}
DESIGN_ROUTES = {
    "reading": {"project-echo", "embodied-echo", "physical-ai-lieu", "lieu-tools"},
    "feature": {"savy", "on-echo", "lieu-website"},
    "about": {"about"}, "works": {"works"}, "cv": {"cv"},
}


def caption_filenames(path):
    if path == "/api/about-captions":
        return {photo.name for photo in (ROOT / "assets" / "about").glob("photo-*.jpg")}
    names = {photo.name for photo in (ROOT / "assets" / "echo" / "project-echo-gallery").glob("gallery-*.jpg")}
    names.add("project-echo-world-montage.jpg")
    return names


def lieu_gallery_filenames():
    directory = ROOT / "assets" / "lieu" / "process-gallery"
    photos = {path.name for path in directory.glob("*.jpg") if not path.name.endswith("-poster.jpg")}
    videos = {path.name for path in directory.glob("*.mp4")}
    return photos, videos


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
        if self.path not in ("/api/tags", "/api/about-order", "/api/lieu-gallery", "/api/design-settings", *CAPTION_FILES) or self.headers.get("Content-Type", "").split(";", 1)[0] != "application/json":
            self.send_error(404)
            return
        if self.headers.get("Origin") not in (None, f"http://127.0.0.1:{PORT}", f"http://localhost:{PORT}"):
            self.send_error(403)
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length < 200_000:
                raise ValueError("Invalid payload size")
            payload = json.loads(self.rfile.read(length))
            if self.path == "/api/design-settings":
                if not isinstance(payload, dict) or set(payload) != {"reading", "feature", "about", "works", "cv"}:
                    raise ValueError("Invalid template settings")
                for scope, template in payload.items():
                    if not isinstance(template, dict) or set(template) != {"desktop", "mobile"}:
                        raise ValueError("Invalid device settings")
                    for values in template.values():
                        if not isinstance(values, dict) or not set(values) <= set(DESIGN_RANGES) | {"bodyAlign", "aboutBioAlign", "elementSpacing"}:
                            raise ValueError("Invalid design controls")
                        for key, value in values.items():
                            if key == "elementSpacing":
                                if not isinstance(value, list) or len(value) > 200:
                                    raise ValueError("Invalid element spacing")
                                for item in value:
                                    if not isinstance(item, dict) or not {"route", "path"} <= set(item) or not set(item) <= {"route", "path", "top", "bottom"} or not isinstance(item["route"], str) or item["route"] not in DESIGN_ROUTES[scope]:
                                        raise ValueError("Invalid element spacing target")
                                    path = item["path"]
                                    if not isinstance(path, list) or not 1 <= len(path) <= 16 or any(type(index) is not int or not 1 <= index <= 500 for index in path):
                                        raise ValueError("Invalid element spacing path")
                                    if not {"top", "bottom"} & set(item) or any(type(item[side]) not in (int, float) or not 0 <= item[side] <= 240 for side in ("top", "bottom") if side in item):
                                        raise ValueError("Invalid element spacing value")
                                continue
                            if key in ("bodyAlign", "aboutBioAlign"):
                                if value not in ("left", "justify"):
                                    raise ValueError("Invalid body alignment")
                                continue
                            minimum, maximum = DESIGN_RANGES[key]
                            if type(value) not in (int, float) or not minimum <= value <= maximum:
                                raise ValueError(f"Invalid value for {key}")
            elif self.path == "/api/tags":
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
            elif self.path == "/api/lieu-gallery":
                photos, videos = lieu_gallery_filenames()
                if not isinstance(payload, dict) or set(payload) != {"hidden", "captions"}:
                    raise ValueError("Invalid gallery data")
                hidden, captions = payload["hidden"], payload["captions"]
                if (not isinstance(hidden, list) or len(hidden) != len(set(hidden))
                    or any(not isinstance(name, str) or name not in photos | videos for name in hidden)):
                    raise ValueError("Invalid hidden gallery items")
                if (not isinstance(captions, dict) or any(
                    name not in photos or not isinstance(value, dict) or set(value) != {"korean"}
                    or not isinstance(value["korean"], str) or len(value["korean"]) > 500
                    for name, value in captions.items()
                )):
                    raise ValueError("Invalid photo comments")
            else:
                expected = caption_filenames(self.path)
                if not isinstance(payload, dict) or set(payload) != expected or any(not isinstance(value, str) or len(value) > 500 for value in payload.values()):
                    raise ValueError("모든 사진의 코멘트 입력값을 보내 주세요.")
        except (ValueError, TypeError, json.JSONDecodeError) as error:
            self.send_json(400, {"error": str(error)})
            return

        if self.path == "/api/design-settings":
            filename, prefix = "design-settings.js", ".design-settings-"
            content = "// Saved by the local design manager.\nwindow.TEMPLATE_DESIGN_SETTINGS = " + json.dumps(payload, ensure_ascii=False, indent=2) + ";\n"
        elif self.path == "/api/lieu-gallery":
            filename, prefix = "lieu-gallery-data.js", ".lieu-gallery-data-"
            gallery_data = {
                "hidden": payload["hidden"],
                "captions": {name: {"korean": value["korean"].strip()} for name, value in payload["captions"].items() if value["korean"].strip()},
            }
            content = "window.LIEU_GALLERY_DATA = " + json.dumps(gallery_data, ensure_ascii=False, indent=2) + ";\n"
        elif self.path in CAPTION_FILES:
            filename, variable = CAPTION_FILES[self.path]
            captions = {name: {"korean": value.strip()} for name, value in payload.items() if value.strip()}
            content = variable + json.dumps(captions, ensure_ascii=False, indent=2) + ";\n"
            prefix = "." + filename.removesuffix(".js") + "-"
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
        self.send_json(200, {"saved": True, **({"captions": captions} if self.path in CAPTION_FILES else {})})


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    print(f"Content CMS: http://127.0.0.1:{PORT}/cms.html", flush=True)
    server.serve_forever()
