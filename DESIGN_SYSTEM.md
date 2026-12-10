# Portfolio design system

## Source of truth

The site and local CMS share the colors, font, motion curve, and gallery spacing in `design-system.css`. Change a shared value there. Page layout and component rules are loaded in this order:

1. `design-system.css` — shared tokens.
2. `styles.css` — site shell, navigation, Works, About, CV, Embodied ECHO, and common responsive rules.
3. `case-studies.css` — shared case study layout, Project ECHO, and gallery components.
4. `lieu.css` — Physical AI LIEU and LIEU Tools content, media, and responsive rules.

The CMS uses `design-system.css` followed by `cms.css`. Keep page-specific adjustments in their owning stylesheet; keep shared values in the token file. Stylesheet order is intentional because later rules refine earlier components.

## Foundations

| Token | Purpose |
| --- | --- |
| `--color-paper`, `--color-black`, `--color-ink` | Background, difference text, and foreground |
| `--color-quiet`, `--color-subtle` | Secondary text and inactive states |
| `--color-line`, `--color-rule` | Borders and quiet dividers |
| `--font-sans` | Portfolio and CMS typeface |
| `--motion-ease-out` | Shared entrance and movement easing |
| `--gallery-gap` | Space between gallery items; overridden to 6px on phones |

The Figma composition uses 1920 × 1080 as its desktop reference. Wide desktop scaling is expressed with `--wide-px` in `case-studies.css`. The five-column grid uses a 24px desktop edge inset and a 20px phone inset. Keep those measurements tied to the relevant page layout instead of creating a global spacing scale that obscures the composition.

## Components and breakpoints

| Component | Owner | Behavior |
| --- | --- | --- |
| Site header, navigation, project list | `styles.css` | Shared across routes |
| About masonry gallery and lightbox | `styles.css` | Five columns desktop, three tablet, two phone |
| CV columns and filters | `styles.css` | Independent desktop columns, one responsive flow |
| Project reading grid and progress | `styles.css`, `case-studies.css` | Text markers determine progress |
| Project ECHO gallery | `case-studies.css` | Existing case study media sequence |
| Physical AI LIEU gallery | `case-studies.css`, `lieu.css` | Original media ratios, pinned details, source-size thumbnails |
| Local content editor | `cms.css` | Uses the same foundation tokens |

The main breakpoints are 560px for phone composition, 900px for stacked case studies, 960px for the CV layout, 1200px for desktop typography, and 1920px for proportional wide-desktop scaling. Keep breakpoints with the component they alter.

## Media and motion rules

- Preserve intrinsic image and video ratios. Declare width and height in HTML to reserve space before media loads. For JPEGs with EXIF rotation, use the dimensions as displayed after rotation; the `srcset` width descriptors must follow that same visual width.
- LIEU gallery images use 1000px thumbnails in the grid and original files in the lightbox. Keep thumbnail and source filenames paired when adding a photo. The gallery distributes items by their declared visual aspect ratios into three desktop columns or two narrow-screen columns; it keeps those columns stable as lazy images load.
- Keep video playback tied to visibility and pause media when its route is inactive.
- Schedule scroll-driven DOM work once per animation frame. Read layout only for the active route.
- Honor `prefers-reduced-motion` for decorative motion. Never make content availability depend on animation.
- Keep the text presentation selector (U+FE0E) after visible arrow characters so mobile fonts do not replace them with emoji.

LIEU gallery exclusions and captions live in `lieu-gallery-data.js` and are edited through the local CMS. Exclusion removes an item from the rendered gallery while keeping its source file available for restoration.
