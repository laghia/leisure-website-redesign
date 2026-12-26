# Fonts

Licensed faces used by `base.css` `@font-face` rules.

## Family names

| CSS `font-family` | Files |
|---|---|
| `"Suisse Int'l"` | `SuisseIntl-*.otf` (+ `.woff` fallback) |
| `Poppins` | `Poppins-*.ttf` (+ `.woff` fallback) |

No `local()` sources — only `url()`, so matching is not poisoned by a failed download.
Headings (`h1`–`h3`) set `"Suisse Int'l"` literally in `base.css` (not via `var()`).
