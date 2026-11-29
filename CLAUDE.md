@AGENTS.md

# ARBYNEX website: rules for every session

ARBYNEX = **AI Agents as a Service**. Master line: **AI agents, built and run for you.**
The public site lives in `app/(site)`. `/admin`, `/api/admin/*` and `/api/chat` are internal tools: leave them alone unless asked. `/demo` is retired and redirects to `/try`.

## Read the docs first
Next.js 16, React 19.3, Tailwind v4, AI SDK v7, Motion. APIs differ from older training data.
- Next: `node_modules/next/dist/docs/` · AI SDK: `node_modules/ai/docs/` · confirm versions with `npm view <pkg> version`.

## Commands
| Task | Command |
|---|---|
| Dev | `npm run dev` |
| Build (runs the copy check first) | `npm run build` |
| Types | `npm run typecheck` |
| Lint | `npm run lint` |
| Unit tests (savings formulas) | `npm test` |
| E2E + axe (needs a build) | `npm run test:e2e` |
| Banned words / exclamation check | `npm run check:copy` |
| Lighthouse | `npm run lighthouse` |

## Content architecture (single source of truth)
All copy and facts live in `content/*.ts`. Never put copy inline in JSX.
`site.ts` (contact, nav, CTAs) · `home.ts` · `agents.ts` (6 agents + page content) · `pricing.ts` · `stats.ts` (only `verified: true` renders) · `faq.ts` · `agent-log.ts` · `industries.ts` · `cases.ts` · `testimonials.ts` (empty; renders only `approved: true`) · `audit.ts` · `site-agent-prompt.ts`.
Formulas: `lib/savings.ts` (shared by calculator and site agent). JSON-LD: `lib/schema.ts`. llms.txt: `lib/llms.ts`.
Changing a price in `pricing.ts` updates pages, schema, llms.txt and the site agent at once.

## Brand
- Colours (tokens in `app/globals.css` `@theme`): ink `#0B0F19` (base), graphite `#161C2A` (cards), line `#232B3D`, line-strong `#2F3A52`, signal `#2CE5A7` (the one accent, ~10%), signal-deep `#0B7A5A` (accent on paper), agent-fill/border `#0F2A23`/`#1E6B54`, amber `#FFB020` (ONLY waiting/missed/needs approval), slate `#8B95A7`, body `#C3CAD6`, paper `#F4F6F8`, slate-deep `#4A5365`.
- Never: Signal or Slate text on Paper. No gradients, glows, blobs, glassmorphism, red.
- Themes: light, dark and system (default). Preference in localStorage `arbynex-theme`, applied before paint by `themeScript` (`lib/theme.ts`, inlined in `app/layout.tsx`). Toggle in the header, Light/Dark/System in the footer. `/admin` stays dark.
- Theme-aware classes: `bg-canvas` (page), `text-fg` (primary text), `text-accent`/`border-accent` (Signal as text or border; Signal-deep on light), `text-warn` (Amber text). `graphite`, `line`, `slate`, `body`, `agent-*` switch automatically. `ink`, `white`, `signal`, `amber`, `paper` are constants: use `bg-ink text-white` only for elements that must stay dark (paper buttons, badges, dialog scrims). Never `text-white` or `text-signal` for normal text.
- Status dots: green = done/live, white = handed to a human, amber = waiting.
- Type: Geist (600 headlines, 400 body), Geist Mono for labels, times, numbers. Utilities: `text-display`, `text-h2`, `text-h3`, `text-lead`, `text-label`, `tabular`.
- Logo: `components/site/Logo.tsx`. Dot is always `#2CE5A7`. Stroke white on dark, ink on light. Only motion: draw-in once.
- Borders not shadows on dark. Radius: cards 16px, controls 10px, chips full.
- Motion: 150/240/400ms, `cubic-bezier(0.2,0.8,0.2,1)`, content visible by default, every animation has a reduced-motion path. No parallax, scroll-jacking, auto-opening chat.
- Icons: Lucide, 1.5 stroke, 20px.

## Voice
Calm, precise, plain English, real numbers. Short sentences. No exclamation marks, no emojis.
Banned (build fails): revolutionize, revolutionary, cutting-edge, unleash, game-changer, game-changing, seamless(ly), leverage, synergy, supercharge, next-gen, next-level, state-of-the-art, world-class, best-in-class, disrupt, magic(al), effortless, turbocharge, skyrocket, 10x, unlock the power.
"Never let a lead go cold." only on the Sales & Lead Agent. "Built to run at 2 AM." only for reliability.

## Honesty rules (non-negotiable)
1. No invented clients, logos, testimonials, reviews, results, team members, awards or "trusted by" strips.
2. No compliance or certification claims (HIPAA, SOC 2, ISO, GDPR-certified…).
3. Every stat has a named, linked, verified source, or it is removed.
4. Illustrative UI is always labelled "Illustrative activity", "Example" or "Example run".
5. Calculator results are labelled as estimates.
6. No fake urgency, visitor counters or status badges.
7. Missing real content = visible placeholder + `TODO(arbaz)` in code, listed in `docs/rebuild/HANDOVER.md`.

## Engineering
- Server Components by default; client islands only for interactivity. Heavy islands (chat, calculator, Cal.com) load via `NearViewport` / dynamic import.
- Every env-dependent feature degrades gracefully (see `.env.example`).
- One H1 per page, sections with `aria-labelledby`, axe must pass.
