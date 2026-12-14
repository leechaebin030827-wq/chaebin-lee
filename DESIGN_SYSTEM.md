# Portfolio design system

The portfolio is a static HTML/CSS/JavaScript site. Its design system names the measurements already used by the site; it does not introduce a new visual scale or a build step. The portfolio and local CMS load the same foundations in this order:

1. `design-system.css` — semantic colors, typography, spacing, layout dimensions, layers, radii, shadows and motion.
2. `layout-system.css` — the `l-container`, `l-grid`, `l-stack` and `l-section` layout primitives.
3. `components/ui.css` — shared controls, cards, modal and repeated project-reading UI.
4. `styles.css` — site shell, routes, About, Works, CV and responsive behavior.
5. `case-studies.css` and `lieu.css` — project-specific media, galleries and responsive overrides.

The CMS loads the first three files followed by `cms.css`. Later styles intentionally override the shared foundations for route-specific behavior.

This is a partial refactor of the existing design, not a fully tokenized codebase. Shared colors, type roles, major widths, gutters and common controls are centralized. Many route-specific `px` dimensions, `clamp()` expressions, media-query breakpoints and one-off media ratios remain in the page stylesheets to preserve the current layout. The admin page's own presentation sizes are not portfolio tokens. Continue converting only values that are genuinely shared, and compare the affected routes before removing a measured exception.

`admin.html` is the visual ADMIN MODE reference for these foundations. It reads live values from `design-system.css`, and the content manager links to it. Its component inventory links only to interface elements already present in the portfolio. Its presentation rules live in `admin.css`; its token values and section navigation live in `admin.js`.

`design-manager.html` edits typography and vertical rhythm. Project ECHO previews the `reading` template (Project ECHO, Physical ECHO, Physical AI LIEU, Tools for LIEU); SAVY previews the `feature` template (SAVY, ECHO Story, LIEU Website). About, Works and CV have separate page settings. Desktop and mobile overrides are stored in `design-settings.js` by the local `cms_server.py` endpoint. `template-design.js` applies only saved overrides, so empty settings retain the existing CSS. The feature template's body controls affect SAVY, the only feature page with long-form body sections.

## Tokens

| Group | Examples | Use |
| --- | --- | --- |
| Surface and text | `--color-bg-primary`, `--color-text-primary`, `--color-text-secondary` | Main paper and typography |
| States and media | `--color-accent`, `--color-grid-guide`, `--color-tool-surface`, `--color-lieu-dark` | Interactive and project-specific states |
| Type | `--font-sans`, `--font-weight-light`, `--type-reading-copy`, `--line-height-body` | Common type roles and measured fluid sizes |
| Spacing | `--space-1` through `--space-25`, `--layout-gutter`, `--gallery-gap-phone` | 4/8px steps plus exact 6px mobile gallery exception |
| Widths | `--layout-reading-width`, `--layout-detail-width`, `--layout-cms-width` | Repeated maximum widths |
| Layer and effect | `--z-header`, `--z-gallery-pinned`, `--radius-play`, `--shadow-cms-footer` | Stacking and decoration |

Legacy `--color-paper`, `--color-ink`, `--color-quiet`, `--color-line` and related names are aliases in the token file. They keep older route rules and the CMS compatible while new rules use the semantic names. Add a new shared value in `design-system.css`, not as another raw color in a page stylesheet.

## Grid and responsive rules

The main composition has five equal guide columns inside a 24px desktop inset and a 20px phone inset. Project reading pages use a 1045:803 media/text grid, a 24px gap and a 535px reading column. The detail opening uses a 510:268 grid with an 850px maximum width. The CMS has a 1500px maximum width and a fluid 20–64px gutter. These measurements are exposed as role tokens and component custom properties; the original aspect ratios and viewport calculations stay with the page that owns them.

The shared breakpoints are phone `max-width: 560px` and stacked project pages `max-width: 900px`. CV has a deliberate `960px` layout change, desktop typography changes at `1200px`, and primary text across About, Works, CV, and project pages stops growing near a 1512px laptop viewport. On wider screens, content widths remain proportional to viewport width while project title, summary, and header offsets stay aligned. The CMS also has 700px and 420px content-specific changes. CSS custom properties cannot be used inside native media queries, so breakpoint values remain in those queries. Do not change a breakpoint without checking all its companion rules.

### Layout primitives

- `l-container`: centered width and side padding via `--container-max` and `--container-gutter`. Used by the CMS main area.
- `l-grid`: grid display, columns and gaps via `--grid-columns` and `--grid-gap`. Used by project views and CMS lists. Responsive page rules can switch it to flex.
- `l-stack`: vertical distance between direct children via `--stack-space`. Used by project story sections; individual case studies can override their chapter spacing.
- `l-section`: section end spacing via `--section-space`. Used by CMS sections.

## Shared UI

`components/ui.css` owns the project pagination controls, reading progress, related-work links, project-details block and About photo lightbox. Buttons use `ui-button` with `data-variant="icon|outline|solid"` and optional `data-size="compact|lightbox"`; outline and solid are used by the CMS controls. The CMS also uses `ui-input` and `ui-card`; the portfolio photo viewer uses `ui-modal`. Selected, expanded, disabled and focus states continue to use native ARIA attributes and selectors rather than parallel state classes where possible. The portfolio's custom cursor and CMS editor behavior remain in their owning scripts.

## Media and motion

- Keep image/video width and height attributes so layout is reserved before loading. JPEG dimensions must follow the displayed EXIF orientation; source-set width descriptors must use that same visual width.
- LIEU gallery thumbnails remain 1000px images, paired with original sources for the lightbox. Its column assignment uses declared intrinsic ratios and stays fixed while lazy media loads.
- Videos play only when visible on the active route. Scroll-driven DOM work is scheduled once per animation frame. Preserve `prefers-reduced-motion` behavior.
- Use the text presentation selector (U+FE0E) after visible arrows so mobile fonts do not replace them with emoji.
- `lieu-gallery-data.js` and `about-captions.js` are content data managed by the CMS, not design tokens.

When adjusting the design, change a shared token or primitive first, then check a phone, tablet, desktop and wide viewport on Works, About, CV and each project page. Keep the CMS usable at 390px and 1440px. This refactor retains the existing visual design and scroll behavior.
