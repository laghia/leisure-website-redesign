# AGENTS.md: Leisure website redesign (RACV Travel & Experiences)

Instructions for any AI coding agent working in this repository (Grok Build, Xcode agents, Codex and similar tools). Read this file in full before making changes.

## 1. Project purpose

Build a fully functioning, responsive, touch-friendly **prototype** for RACV Travel & Experiences (T&E), implemented from the team's Figma wireframes and designs. The production site runs on **Adobe Experience Manager (AEM)**; this repo is a static HTML/CSS/JS reference that must stay easy to map back to Figma (via `docs/figma-map.md`) and to hand to AEM authors/devs.

The Figma file is the source of truth for layout, content hierarchy, colour, type and spacing.

- **Figma file:** Future-state explorations
  https://www.figma.com/design/UpGtgbdLsgJOFq4u1F4R2R/Future-state-explorations
- **Main sections on the board:** `Section components`, `Travel and experiences`, `Resort`, `Torquay Prototype`

## 2. Tech stack

- Plain **HTML5, CSS and vanilla JavaScript (ES modules)**. No framework and no build step unless the team approves one.
- No external CDN libraries without approval. If a library is genuinely needed, propose it first and explain why.
- Local preview: run `python3 -m http.server 8000` from the repo root and open http://localhost:8000.
- Asset URLs are **root-absolute** (`/assets/...`) so nested page paths resolve correctly.

## 3. Site map and folder structure

### Page tree (prototype paths)

Paths mirror the content hierarchy (and loosely match AEM-style URLs such as `https://www.racv.com.au/travel-experiences.html`). Prefer nested folders with a named `.html` file at each level:

```
/index.html                          → Stub / entry; links into the prototype
/travel-experiences.html             → Travel & Experiences (hub)
/travel-experiences/resorts.html     → RACV Resorts hub
/travel-experiences/resorts/cobram.html
/travel-experiences/resorts/noosa.html
/travel-experiences/resorts/torquay.html
/travel-experiences/resorts/torquay/dining-bar.html
/travel-experiences/resorts/torquay/dining-bar/number-one.html
```

Cobram, Noosa, Torquay (and future resorts) share the **same section components** with content/variant differences — do not fork whole page templates per resort unless the design requires it.

### Repo layout

```
/
├── index.html
├── travel-experiences.html
├── travel-experiences/
│   ├── resorts.html
│   └── resorts/
│       ├── cobram.html
│       ├── noosa.html
│       ├── torquay.html
│       └── torquay/
│           ├── dining-bar.html
│           └── dining-bar/
│               └── number-one.html
├── assets/
│   ├── css/
│   │   ├── tokens.css         # Design tokens from Figma
│   │   ├── base.css           # Reset, typography, global elements
│   │   ├── layout.css         # Grid, containers, breakpoints
│   │   └── components/        # One file per shared section/UI component
│   ├── js/
│   │   ├── main.js            # Entry point, imports components
│   │   └── components/        # One module per interactive component
│   ├── images/
│   ├── icons/
│   └── fonts/
├── docs/
│   └── figma-map.md           # Figma node link → page/component mapping
└── AGENTS.md
```

Create page HTML files only when that page is being built. Until then, keep the folder tree documented here and in `docs/figma-map.md`.

## 4. Component-first architecture

**Build shared section components before pages.** The Figma **Section components** board is the component library:

https://www.figma.com/design/UpGtgbdLsgJOFq4u1F4R2R/Future-state-explorations?node-id=1161-21554

- Implement each section once under `assets/css/components/` (and `assets/js/components/` when interactive).
- Name modules after Figma where sensible (e.g. `nav.css`, `hero.css`, `card-grid.css`, `cta-footer.css`).
- Pages only **compose** components and supply content / BEM modifiers.
- Prefer **variants** (modifiers or data attributes) over new components. Create a wholly new component only when no existing one can express the design.
- Resort pages (Torquay, Cobram, Noosa, …) reuse the same sections with different content and allowed variants.

### Figma frame roles

| Board / frames | Role |
|---|---|
| **Section components** | Source of truth for shared section UI |
| **Travel and experiences** — Web + Mobile pairs | Page layouts for T&E and Resorts hubs; compose shared sections |
| **Resort** — Web/Mobile Torquay, Cobram, Noosa, Dining & Bars, Number One | Page layouts for resort and child pages |
| **Torquay Prototype** — scenes + `Carousel / Experiences` + `Carousel / Explore the region` | Reference for how **Experiences** and **Explore the region** carousels behave; not the Torquay page layout source |
| **Web/RACV Resorts – sticky nav with book button** | Preferred Resorts hub behaviour when the user scrolls (sticky nav + book) |
| Mobile frames (402px) | **Responsive reference for the same page**, not separate URLs or HTML files |
| Alt / unnamed prototype mobiles | Out of scope unless explicitly requested |

**Torquay page source of truth:** Resort `Web/Torquay` + `Mobile/Torquay` (full-page scrolls). Use Torquay Prototype only for Experiences / Explore-the-region carousel structure and interaction.

## 5. Figma workflow (MCP)

The Figma MCP server is link-based. Always work from a specific node link, never the whole file, unless asked.

For every page or component:

1. **Get the node link.** The user supplies it, or it is looked up in `docs/figma-map.md`. In Figma, the user can right-click a frame and choose Copy link to selection.
2. **Read before writing:**
   - `get_metadata`: list frames, names and sizes
   - `get_design_context`: layout, structure and styles for the node
   - `get_variable_defs`: colours, type and spacing variables used
   - `get_screenshot`: a visual reference to compare against
3. **Map to tokens.** Use the values in `tokens.css`. If Figma uses a value not yet in tokens, add it to `tokens.css` with a meaningful name. Never hard-code raw hex or pixel values in component CSS.
4. **Reuse components.** Check `assets/css/components/` and `assets/js/components/` before creating anything new. Match Figma component names where sensible. Prefer variants over duplicates.
5. **Assets.** Export images and icons from Figma into `assets/images` or `assets/icons`. Do not hotlink Figma asset URLs in production code.
6. **Record the mapping.** Add the node link and the file(s) built to `docs/figma-map.md`.
7. **Compare (required).** After building, take / use the Figma `get_screenshot` for the node and compare the implementation at **mobile (~402px)** and **desktop (1440px)**. List every visual or structural difference (spacing, type, colour, missing elements, interaction). Do not claim pixel-perfect without that list; aim for no unexplained diffs.

Do **not** write to the Figma canvas unless the user explicitly asks.

## 6. Responsive rules

- **Mobile first.** Base styles target small screens; enhance with `min-width` media queries.
- **One HTML page per URL.** Web and Mobile Figma frames are two widths of the same page — implement with responsive CSS, not two documents.
- **Design reference widths** (confirmed from the Figma file): mobile frames are **402px** wide and web frames are **1440px** wide. There are no tablet designs, so layouts between these widths must flow fluidly. Flag any tablet layout decision that the designs don't answer.
- **Breakpoints:**

| Token | Min width | Typical device | Figma reference |
|---|---|---|---|
| `--bp-sm` | 0 | Phones | Mobile frames (402px) |
| `--bp-md` | 768px | Tablets / small landscape | None; adapt from mobile and web |
| `--bp-lg` | 1024px | Small laptops | Web frames, scaled down |
| `--bp-xl` | 1440px | Desktop (max content width) | Web frames (1440px) |

- **Full-page vs viewport frames:** most web and mobile frames are full-page scrolls (e.g. Web/Noosa 1440 × 11700). Torquay Prototype 1440 × 900 frames are viewport "scenes" used as carousel/section references, not as the Torquay page composition source.
- **Carousel frames:** very wide frames such as `Carousel / Experiences` (10592 × 2028) and `Carousel / Explore the region` (7584 × 2028) show every slide laid side by side. Build them as one swipeable scroll-snap carousel, not as a wide page.

- Use CSS Grid and Flexbox; avoid fixed heights.
- Use `clamp()` for fluid type and spacing between breakpoints.
- Responsive images: `<picture>` / `srcset` with `sizes`, `loading="lazy"` below the fold, explicit `width`/`height` to prevent layout shift.
- No horizontal scroll at any width from 320px up, except intentional carousels.

## 7. Touch-friendly interaction rules

- **Minimum touch target 44 × 44 CSS px**, with at least 8px between adjacent targets.
- **No hover-only functionality.** Anything revealed on hover must also work by tap and keyboard.
- Use `@media (hover: hover) and (pointer: fine)` for hover-only styling enhancements.
- **Carousels:** native horizontal scroll with `scroll-snap-type`, swipe on touch, visible previous/next buttons and position indicators, keyboard operable. No autoplay, or provide a pause control.
- **Menus and drawers:** open by tap, close by tap outside, close button and Esc; trap focus while open.
- **Forms:** correct `type` and `inputmode` (email, tel, numeric), `autocomplete` attributes, labels always visible, large tap-friendly controls.
- Use Pointer Events (`pointerdown`/`pointerup`) rather than separate mouse and touch handlers.
- Disable the double-tap zoom delay with `touch-action: manipulation` on interactive controls. Never disable pinch zoom.
- Respect `prefers-reduced-motion` for all animation.

## 8. Accessibility (WCAG 2.2 AA)

- Semantic HTML first (`header`, `nav`, `main`, `section`, `button`, `a`). Use ARIA only when native elements cannot do the job.
- One `h1` per page; logical heading order.
- Colour contrast at least 4.5:1 for body text and 3:1 for large text and UI components. Flag any Figma colours that fail.
- Visible focus styles on every interactive element.
- All images have meaningful `alt` text, or `alt=""` if decorative.
- Everything works with keyboard only and with VoiceOver on iPhone.

## 9. Code conventions

- **HTML:** 2-space indent, lowercase, double quotes, one component per clearly commented block.
- **CSS:** BEM-style class names (`.card`, `.card__title`, `.card--featured`); CSS custom properties for all tokens; no `!important` except for utilities.
- **JS:** ES modules, `const`/`let`, no globals; each component exports an `init()` function and progressively enhances working HTML.
- Pages must be usable (content readable, links work) with JavaScript disabled.
- Keep files small and focused; comment the *why*, not the *what*.

## 10. Definition of done (per page or component)

- [ ] Matches the Figma design at **~402px and 1440px** (and fluid in between); **differences listed** after comparing to the Figma screenshot
- [ ] Uses tokens only; no stray hard-coded colours, fonts or spacing
- [ ] Reuses existing components/variants where possible; no unjustified new component
- [ ] Touch targets at least 44px; swipe and tap interactions work on a real phone
- [ ] Keyboard and screen-reader checks pass
- [ ] No console errors; images optimised and lazy-loaded
- [ ] `docs/figma-map.md` updated with node link → file mapping

## 11. Git and safety rules

- Work on a feature branch (`feature/<page-or-component>`), not directly on `main`, unless told otherwise.
- **One branch per piece of work**; merge (or prepare to merge) as each component or page section lands. Do not pile unrelated work on one long-lived branch.
- Make small, descriptive commits — ideally after each working section (e.g. hero, then carousel).
- **Never run `git push`, force-push, or delete branches without the user's explicit approval.**
- Never commit secrets, tokens, `.env` files or personal data. Keep any Figma access token out of the repo.
- Do not install packages or add dependencies without approval.
- If a design is ambiguous or a Figma node is missing, stop and ask rather than guess.

## 12. How to work

1. **Plan first.** Summarise what you'll build, which Figma nodes you'll use, which files you'll create or change, and any questions — then wait for approval.
2. **Build order:** shared section components from **Section components** first, then pages. First page: **Travel & Experiences** (`travel-experiences.html`).
3. **One section at a time** on a page (hero, then next block, …). Avoid “build the whole page” in one pass.
4. After each section: compare to the Figma screenshot at 402px and 1440px, **list every difference**, then stop for review / commit.
5. User commits as they go (or asks the agent to commit); keep commits small.
