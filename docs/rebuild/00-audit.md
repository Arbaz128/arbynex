# Rebuild audit (Phase 0)

Branch: `rebuild/aaas-2026` · Date: 2026-11-28

## What exists

| Area | Current state |
|---|---|
| Framework | Next.js 16.2.9 (App Router, `proxy.ts`), React 19.2.4, TypeScript strict |
| Styling | Tailwind v4 (CSS-first `@theme`), old cyan/violet/pink gradient palette, Inter + Outfit from `next/font/google` |
| Animation | `framer-motion` 12, plus canvas `Particles` and `CursorGlow` (both banned by the new brief) |
| Public routes | `/` (single long landing page), `/demo` (Groq-backed booking chatbot demo used in outreach) |
| Private routes | `/admin/*` + `/api/admin/*` (n8n lead-automation dashboard, JWT auth via `jose`) |
| APIs | `/api/chat` (Groq, used by `/demo` and `ChatWidget`), `/api/contact` (forwards to n8n webhook) |
| SEO | `sitemap.ts`, `robots.ts`, `opengraph-image.tsx`, `twitter-image.tsx`, `icon.tsx`, `apple-icon.tsx`, static `public/llms.txt`, JSON-LD in layout |
| Assets | New brand logos already in `public/logo/` (SVG + PNG), `public/arbaz-photo.jpeg` (real founder photo), brand board, LinkedIn banners |
| Hosting | Vercel (per README). n8n runs separately on Render |
| Analytics | None found |

There is no `brand-kit/` folder next to the brief; the same logo files live in `public/logo/`, so they are used from there.

## Keep

- `/admin/*`, `/api/admin/*`, `lib/auth.ts`, `lib/session.ts`, `lib/n8n.ts`, `lib/admin-data.ts`, `proxy.ts`: internal tooling, untouched by the rebuild.
- `/demo` and `/api/chat`: the home-services booking demo is used in cold outreach. Kept as is, removed from the sitemap. `TODO(arbaz): decide whether /demo stays public long term`.
- `/api/contact` + `N8N_CONTACT_WEBHOOK_URL`: the audit form also forwards leads to n8n (in addition to Resend) so the existing lead pipeline keeps working.
- `public/logo/*`, `public/arbaz-photo.jpeg`.
- Real extra case details found in `components/Work.tsx`: Floww URL `https://floww.build`, Toolrift URL `https://toolrift.co`, DokanOS feature list (POS, inventory, billing, credit book, reporting, end-of-day reconciliation, multi-user, backup/restore, licensing). Marked `TODO(arbaz): confirm`.

## Replace

- All public landing components (`components/Hero.tsx`, `Services`, `AiAutomation`, `TechStack`, `Work`, `Industries`, `Process`, `WhyUs`, `Faq`, `Cta`, `Footer`, `Navbar`, `Marquee`, `Particles`, `CursorGlow`, `Reveal`, `LeadForm`, `ChatWidget`).
- `lib/seo-data.ts`, static `public/llms.txt` (becomes a route handler from content files), old palette and fonts in `globals.css`.
- Old copy contains claims the new brief forbids or changes (prices from $150, "pay after demo", Saudi/EU/PK area served, Urdu). All replaced by `src/content/*`.
- Contact email changes from a personal Gmail to `hello@arbynex.com`.

## Path decision

Already Next.js 16. Upgrade in place: Next 16.4.x, React 19.x latest, keep Tailwind v4, swap `framer-motion` for `motion`, add Geist via the `geist` package. No new app scaffold needed.

## Redirect map (old → new)

| Old URL | New URL | Note |
|---|---|---|
| `/` | `/` | |
| `/#services` | `/#agents` (hash, client side; cannot be redirected server side) | keep an `id="services"` alias anchor |
| `/#ai` | `/#agents` | alias anchor |
| `/#work` | `/#work` | |
| `/#process` | `/#how-it-works` | alias anchor |
| `/#faq` | `/#faq` | |
| `/#contact` | `/#audit` | alias anchor |
| `/demo` | `/demo` | kept |

Hash fragments never reach the server, so they are handled with alias anchors on the new home page, not `next.config` redirects. No other public URLs existed.

## Risks

- Placeholders until Arbaz provides: Cal.com link, Resend key + domain, Anthropic key, Upstash, Turnstile, WhatsApp decision for the public site.
- The three "Why now" stats must be verified against original sources before they render.
- Lighthouse 95+ on mobile needs the chat, calculator and Cal.com to stay out of the initial bundle.
