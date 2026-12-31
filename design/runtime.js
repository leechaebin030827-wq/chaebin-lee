window.SITE_DESIGN = {
  "breakpoints": {
    "compact": 360, "narrow": 420, "capture": 520, "phone": 560, "smallMedia": 600, "smallCanvas": 640,
    "cms": 700, "panel": 900, "stacked": 1200, "laptop": 1512, "wide": 1920,
    "shortHeight": 540, "lieuTablet": 640, "lieuDesktop": 1024, "lieuWide": 1440
  },
  "previews": {
    "desktop": { "width": 1440, "height": 900, "label": "PC" },
    "tablet": { "width": 820, "height": 1080, "label": "태블릿" },
    "phone": { "width": 390, "height": 844, "label": "모바일" },
    "mobile": { "width": 402, "height": 874, "label": "iPhone 16 Pro" }
  },
  "preview": { "minimumScale": 0.1, "minimumHeight": 220, "desktopReserve": 135, "controlDelay": 180, "draftDelay": 450 },
  "works": { "rows": 4, "hoverDistance": 24 },
  "floating": {
    "aboutStart": [0.1578, 0.4639], "cvStart": [0.68, 0.36],
    "aboutVelocity": [34, -23], "cvVelocity": [-28, 21],
    "termVelocity": [18, 16], "velocityStep": [3, 2],
    "desktop": [[0.12,0.18],[0.65,0.15],[0.35,0.33],[0.72,0.43],[0.08,0.58],[0.48,0.68],[0.21,0.84],[0.68,0.82]],
    "mobile": [[0.04,0.12],[0.62,0.21],[0.14,0.32],[0.59,0.43],[0.05,0.55],[0.45,0.66],[0.13,0.78],[0.54,0.89]]
  },
  "motion": {
    "galleryStep": 45, "entrance": 1850, "maxStagger": 12, "cvIntroStep": 48,
    "cvStart": 390, "itemStep": 75, "worksStep": 85, "worksExpand": 450,
    "cvWrapPause": 180, "cvWrapLock": 320, "cvOpen": 340, "burst": 420,
    "travel": 1150, "trailLimit": 120, "maxFrameSeconds": 0.05
  },
  "scroll": {
    "adminMargin": "-15% 0px -70% 0px", "revealMargin": "0px 0px -8% 0px",
    "carouselDelay": 100, "visibilityThreshold": 0.01, "progressFraction": 0.82, "focusOffset": 120, "snapTolerance": 12,
    "cvFadeInset": 24, "cvExit": 36, "cvEnter": 48, "galleryHysteresis": 40,
    "videoThreshold": 0.25, "sequenceInset": 0.15, "flowInset": 0.1, "galleryWeight": 0.02
  },
  "pdf": {
    "width": 595.28, "height": 841.89, "margin": 28, "scale": 4,
    "name": 28, "heading": 12, "body": 10, "line": 12, "leading": 11.7,
    "nameGap": 38, "contactGap": 15, "introGap": 18, "titleGap": 16, "ruleGap": 6,
    "rule": 0.6, "metaMin": 90, "locationMax": 190, "dateMax": 150, "metaPad": 5,
    "metaGap": 10, "indent": 14, "bullet": 6, "textIndent": 16, "copyGap": 3, "itemGap": 10
  }
};
