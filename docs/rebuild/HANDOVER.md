# ARBYNEX rebuild: handover

Branch: `rebuild/aaas-2026` · Not merged, not deployed. Ask before merging to `main`.

## 1. What was built

| Route | What it does |
|---|---|
| `/` | Hero with live Agent Log, proof strip, verified "Why now" stats, six agents, As a Service, How it works (scroll progress line), Reliability, live site agent, pricing, proof, industry tabs, calculator teaser, founder, FAQ, final CTA with Cal.com |
| `/agents` + 6 agent pages | One typed template: hero + filtered live log (view transition from the home card), handles, 4 steps, labelled example, tools, guardrails, fit, price pointer, FAQ, related agents, Service + FAQ + Breadcrumb JSON-LD, per-agent OG image |
| `/pricing` | Plan cards, comparison table, full calculator with formulas, pricing FAQ |
| `/audit` (`?type=saas`) | Server Action form (Zod, honeypot, Turnstile, rate limit) → Resend notification + auto-reply + n8n forward → Step 2 Cal.com embed prefilled |
| `/work` + 4 cases | Context, what we built, HTML system diagram, outcome (real facts only), stack |
| `/saas`, `/about`, `/privacy`, `/terms` | As specified; legal pages are drafts |
| 404 | Branded Agent Log 404 |
| `/api/agent` | AI SDK v7 + Anthropic, 5 tools reading the content files, 12-turn cap, per-IP + daily caps; falls back to a labelled scripted demo mode |
| SEO | Metadata per route, OG images (local Geist), JSON-LD, `sitemap.xml`, `robots.txt` (AI crawlers allowed), `/llms.txt`, `/llms-full.txt` |
| Security | CSP, HSTS, nosniff, Referrer-Policy, Permissions-Policy, frame-ancestors none |

Kept untouched: `/admin`, `/api/admin/*`, `/demo`, `/api/chat`, `/api/contact`.

## 2. Scores
See section 8 (filled after the QA run).

## 2b. What works today with the current .env
- **Site agent is live** on Groq (`openai/gpt-oss-120b`) using your existing `GROQ_API_KEY`; it switches to Anthropic as soon as `ANTHROPIC_API_KEY` is set. Tested: real replies and tool calls (`get_pricing`).
- **/demo bot fixed**: Groq retired `llama-3.3-70b-versatile`, so /demo now uses `openai/gpt-oss-120b` too.
- **Leads**: audit form and site-agent leads go to your n8n `contact` webhook (`N8N_BASE_URL/webhook/contact`, payload per docs/n8n-setup.md §4) and by email once Resend is set. If both fail in production, the visitor sees a clear message with the email address.
- **Booking**: without a Cal.com link, "Pick a time" opens /audit.

## 2c. Trust and conversion pass (29 Nov 2026)
- **Home page cut from 16 to 9 sections** (~10.6 screens on desktop, was ~16): live agent moved up; As a Service + Reliability merged into How it works; Why now, Reliability moved to /agents; calculator lives on /pricing; case studies on /work (linked from Founder); FAQ shows 6 questions (schema matches).
- **No LIVE badges** on illustrative logs (hero, agent pages).
- **Home services first** in "Who it's for", linked to the new **/home-services** page.
- **/home-services**: live missed-call text-back demo (fictional "Northside Plumbing", labelled), real AI via `/api/try/chat` with a `book_visit` tool.
- **/try**: visitor enters their website; `/api/try/read` reads up to 3 public pages (http(s) only, public IPs only, 6s/1.5 MB caps, signed context) and the agent answers from them. Limits: 6 site reads and 40 demo messages per IP per hour.
- Scene videos on agent pages and home (sound on by default, muted fallback until first interaction).

## 3. What Arbaz must provide
- [ ] **Most urgent:** Cal.com link. Live site currently shows "Booking calendar not available" on every booking CTA
- [ ] Confirm the founder photo in `public/arbaz-photo.jpeg` is the one to use (it is used on Home and About)
- [ ] WhatsApp number → `NEXT_PUBLIC_WHATSAPP_NUMBER` (links stay hidden until set)
- [ ] Cal.com event link → `NEXT_PUBLIC_CAL_LINK` (mailto fallback until set)
- [ ] Resend API key + verify the arbynex.com domain → `RESEND_API_KEY`, `RESEND_FROM`
- [ ] Anthropic API key → `ANTHROPIC_API_KEY` (site agent is in demo mode until set)
- [ ] Upstash Redis → `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`
- [ ] Turnstile keys → `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`
- [ ] Approve: founder quote, location line, Agent Team / Custom inclusions, NDA line on /work
- [ ] Case-study details and permission to name clients; confirm floww.build and toolrift.co links, DokanOS feature list, Toolrift stack
- [ ] Legal review of /privacy and /terms
- [ ] Optional: voice demo number → `NEXT_PUBLIC_VOICE_DEMO_NUMBER`
- [ ] Real testimonials (with `approved: true`) when available
- [x] `/demo` retired (29 Nov 2026): 308 redirect to `/try`
- [ ] The `arbaz@arbynex.com` mailbox must exist (it replaced the old Gmail address)

## 4. Every TODO(arbaz)
| File | Line | Item |
|---|---|---|
| content/site.ts | 13 | Confirm location line |
| components/site/Footer.tsx | 18 | Confirm location line |
| app/(site)/about/page.tsx | 45 | Confirm location line |
| content/home.ts | 111 | Approve founder quote |
| components/site/home/Sections2.tsx | 107 | Approve founder quote |
| content/pricing.ts | 33 | Confirm Agent Team and Custom inclusions |
| content/cases.ts | 44 | Hosting platform: client name/permission, real numbers |
| content/cases.ts | 52 | Floww: confirm public URL |
| content/cases.ts | 76 | DokanOS: confirm feature list (from old site) |
| content/cases.ts | 96 | Toolrift: confirm URL and stack |
| app/(site)/work/page.tsx | 24 | Confirm NDA line |
| app/(site)/privacy/page.tsx | 11 | Legal review |
| app/(site)/terms/page.tsx | 11 | Legal review |

## 5. Redirect map
| Old | New | How |
|---|---|---|
| `/` | `/` | same |
| `/demo` | `/try` | 308 in `next.config.ts` (old med spa demo retired) |
| `/#services`, `/#ai` | `/#agents` | alias anchors on the home page |
| `/#process` | `/#how-it-works` | alias anchor |
| `/#contact` | `/#book` | alias anchor |
| `/#work`, `/#faq` | same | same IDs |
| `/contact`, `/services` | `/audit`, `/agents` | 308 in `next.config.ts` (defensive) |

## 6. How to run, test and deploy
```bash
npm install
cp .env.example .env.local   # fill what you have; everything degrades gracefully
npm run dev                  # http://localhost:3000
npm run build && npm start   # production build
npm test                     # savings formula unit tests
PW_CHANNEL=chrome npm run test:e2e   # isolated: no AI keys, mock n8n on :3199; checks routes, axe, nav, tabs, FAQ, calculator, chat demo, audit lead delivery
```
Deploy: Vercel (unchanged). Add the env vars from `.env.example` in project settings. No DNS changes needed.

## 7. What I'd do next
1. Arabic RTL version for UAE buyers (layout already uses logical properties).
2. A real voice-agent demo line on the Voice Agent page.
3. An insights section with real teardown write-ups (the "teardown" LinkedIn offer) to feed search and AI citations.

## 8. QA results (28 Nov 2026, production build)
| Check | Result |
|---|---|
| `build`, `typecheck`, `lint`, copy check | Pass, zero errors |
| Unit tests (`lib/savings.ts`) | 5/5 pass |
| Playwright (20 routes + 404 + nav, mobile menu, tabs, FAQ, calculator, chat demo mode, audit form) | 29/29 pass (`PW_CHANNEL=chrome npm run test:e2e`) |
| axe (WCAG 2.2 AA) on every route | 0 violations |
| Horizontal overflow at 375/768/1280/1440 | None after fix |
| Screenshots | `docs/rebuild/screens/` (not committed; regenerate with `node tests/e2e/screens.mjs`) |
| Initial JS, gzipped | Home 222 KB, agent page 220 KB, pricing 219 KB, audit 217 KB. About 150 KB of that is the React 19 + Next.js runtime; site code is ~50 KB. Chat, calculator and Cal.com are lazy. **Above the 150 KB target.** |
| Lighthouse | **Not run**: the C: drive ran out of space while downloading Lighthouse. Run `npx lighthouse http://localhost:3000 --form-factor=mobile` after freeing space. |

Known gaps against the brief:
- Case studies are typed TS (`content/cases.ts`), not MDX. Same content model, simpler build.
- Motion library not used: every animation is CSS (smaller bundle).
- `/audit` renders on demand (it reads `?type=saas`); all other marketing pages are static.
