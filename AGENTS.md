# AGENTS.md: Leisure website redesign (RACV Travel & Experiences)

Instructions for any AI coding agent working in this repository (Grok Build, Xcode agents, Codex and similar tools). Read this file in full before making changes.

## 1. Project purpose

Build a fully functioning, responsive, touch-friendly website for RACV Travel & Experiences (T&E), implemented from the team's Figma wireframes and designs. The Figma file is the source of truth for layout, content hierarchy, colour, type and spacing.

- **Figma file:** Future-state explorations
  https://www.figma.com/design/UpGtgbdLsgJOFq4u1F4R2R/Future-state-explorations
- **Main sections on the board:** `components`, `Travel and experiences`, `Resort`, `Torquay Prototype`

## 2. Tech stack

- Plain **HTML5, CSS and vanilla JavaScript (ES modules)**. No framework and no build step unless the team approves one.
- No external CDN libraries without approval. If a library is genuinely needed, propose it first and explain why.
- Local preview: run `python3 -m http.server 8000` from the repo root and open http://localhost:8000.

## 3. Folder structure

```
/
├── index.html                 # Home / landing
├── pages/                     # One HTML file per page (e.g. resort.html, torquay.html)
├── assets/
│   ├── css/
│   │   ├── tokens.css         # Design tokens from Figma (colours, type, spacing, radii, shadows)
│   │   ├── base.css           # Reset, typography, global elements
│   │   ├── layout.css         # Grid, containers, breakpoints
│   │   └── components/        # One file per component (header.css, card.css, carousel.css…)
│   ├── js/
│   │   ├── main.js            # Entry point, imports components
│   │   └── components/        # One module per interactive component
│   ├── images/                # Exported from Figma; optimised (WebP/AVIF + fallback)
│   └── icons/                 # SVG icons exported from Figma
├── docs/
│   └── figma-map.md           # Figma node link → page/component mapping
└── AGENTS.md
```

## 4. Figma workflow (MCP)

The Figma MCP server is link-based. Always work from a specific node link, never the whole file, unless asked.

For every page or component:

1. **Get the node link.** The user supplies it, or it is looked up in `docs/figma-map.md`. In Figma, the user can right-click a frame and choose Copy link to selection.
2. **Read before writing:**
   - `get_metadata`: list frames, names and sizes
   - `get_design_context`: layout, structure and styles for the node
   - `get_variable_defs`: colours, type and spacing variables used
   - `get_screenshot`: a visual reference to compare against
3. **Map to tokens.** Use the values in `tokens.css`. If Figma uses a value not yet in tokens, add it to `tokens.css` with a meaningful name. Never hard-code raw hex or pixel values in component CSS.
4. **Reuse components.** Check `assets/css/components/` and `assets/js/components/` before creating anything new. Match Figma component names where sensible.
5. **Assets.** Export images and icons from Figma into `assets/images` or `assets/icons`. Do not hotlink Figma asset URLs in production code.
6. **Record the mapping.** Add the node link and the file(s) built to `docs/figma-map.md`.
7. **Compare.** After building, compare the result against the Figma screenshot at each breakpoint and list any differences.

Do **not** write to the Figma canvas unless the user explicitly asks.

## 5. Responsive rules

- **Mobile first.** Base styles target small screens; enhance with `min-width` media queries.
- **Breakpoints** (confirm against the Figma frame widths and update here if they differ):

| Token | Min width | Typical device |
|---|---|---|
| `--bp-sm` | 0 | Phones (design at 375px) |
| `--bp-md` | 768px | Tablets / small landscape |
| `--bp-lg` | 1024px | Small laptops |
| `--bp-xl` | 1440px | Desktop (max content width) |

- Use CSS Grid and Flexbox; avoid fixed heights.
- Use `clamp()` for fluid type and spacing between breakpoints.
- Responsive images: `<picture>` / `srcset` with `sizes`, `loading="lazy"` below the fold, explicit `width`/`height` to prevent layout shift.
- No horizontal scroll at any width from 320px up, except intentional carousels.

## 6. Touch-friendly interaction rules

- **Minimum touch target 44 × 44 CSS px**, with at least 8px between adjacent targets.
- **No hover-only functionality.** Anything revealed on hover must also work by tap and keyboard.
- Use `@media (hover: hover) and (pointer: fine)` for hover-only styling enhancements.
- **Carousels:** native horizontal scroll with `scroll-snap-type`, swipe on touch, visible previous/next buttons and position indicators, keyboard operable. No autoplay, or provide a pause control.
- **Menus and drawers:** open by tap, close by tap outside, close button and Esc; trap focus while open.
- **Forms:** correct `type` and `inputmode` (email, tel, numeric), `autocomplete` attributes, labels always visible, large tap-friendly controls.
- Use Pointer Events (`pointerdown`/`pointerup`) rather than separate mouse and touch handlers.
- Disable the double-tap zoom delay with `touch-action: manipulation` on interactive controls. Never disable pinch zoom.
- Respect `prefers-reduced-motion` for all animation.

## 7. Accessibility (WCAG 2.2 AA)

- Semantic HTML first (`header`, `nav`, `main`, `section`, `button`, `a`). Use ARIA only when native elements cannot do the job.
- One `h1` per page; logical heading order.
- Colour contrast at least 4.5:1 for body text and 3:1 for large text and UI components. Flag any Figma colours that fail.
- Visible focus styles on every interactive element.
- All images have meaningful `alt` text, or `alt=""` if decorative.
- Everything works with keyboard only and with VoiceOver on iPhone.

## 8. Code conventions

- **HTML:** 2-space indent, lowercase, double quotes, one component per clearly commented block.
- **CSS:** BEM-style class names (`.card`, `.card__title`, `.card--featured`); CSS custom properties for all tokens; no `!important` except for utilities.
- **JS:** ES modules, `const`/`let`, no globals; each component exports an `init()` function and progressively enhances working HTML.
- Pages must be usable (content readable, links work) with JavaScript disabled.
- Keep files small and focused; comment the *why*, not the *what*.

## 9. Definition of done (per page or component)

- [ ] Matches the Figma design at mobile, tablet and desktop widths (differences listed)
- [ ] Uses tokens only; no stray hard-coded colours, fonts or spacing
- [ ] Touch targets at least 44px; swipe and tap interactions work on a real phone
- [ ] Keyboard and screen-reader checks pass
- [ ] No console errors; images optimised and lazy-loaded
- [ ] `docs/figma-map.md` updated

## 10. Git and safety rules

- Work on a feature branch (`feature/<page-or-component>`), not directly on `main`, unless told otherwise.
- Make small, descriptive commits.
- **Never run `git push`, force-push, or delete branches without the user's explicit approval.**
- Never commit secrets, tokens, `.env` files or personal data. Keep any Figma access token out of the repo.
- Do not install packages or add dependencies without approval.
- If a design is ambiguous or a Figma node is missing, stop and ask rather than guess.

## 11. How to work

1. **Plan first.** Summarise what you'll build, which Figma nodes you'll use and which files you'll create or change, then wait for approval.
2. Build one page or component at a time.
3. After building, report what was done, what differs from Figma, and anything that needs a design decision.
