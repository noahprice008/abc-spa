# Asset sources

Phase 2 visual upgrade did not add third-party stock, fonts, or paid assets.

| Asset | Origin | Licence |
| --- | --- | --- |
| Existing SpaFlow logos, app icons, hero and tour screenshots | Already in this repository | ELEVEX / SpaFlow brand artwork |
| Share preview pictures (`og-image.jpg`, `og-image-he.jpg`) | Already in this repository | ELEVEX |
| Crystal X splash mark | Inline SVG matching the approved ELEVEX mark on `elevex.digital` | ELEVEX brand artwork |
| Rubik | Self-hosted in `public/fonts/` | SIL Open Font License (`public/fonts/OFL.txt`) |
| Phone-size hero pictures (`public/hero/*-780.webp`, `public/hero/*-390.webp`) | Resized from the existing hero WebP files | Same as the source screenshots |
| Share and splash UI | Inline SVG / Lucide icons already used by the site | Lucide: ISC |

No new paid services were added.

## Hosting notes

Hashed `/assets/` files already leave the live Caddy host with `cache-control: public, max-age=31536000, immutable`, and HTML/CSS are gzipped. Public images, fonts, and the manifest currently leave Caddy with no `Cache-Control`. This repo now ships `public/_headers` for Cloudflare-style hosts and HTML `no-cache` from `src/server.ts`. HTML compression stays with the host: Caddy already gzips HTML, and a second gzip in the app would break the page. After deploy, Hostinger/Caddy should add long cache headers for `/hero/*`, `/tour/*`, `/fonts/*`, icons, and the share pictures, pass those headers through, and keep gzip/brotli on for HTML, CSS, JS, SVG, JSON, and the web manifest.
