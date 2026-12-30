---
name: noufal-website-context
description: Everything about Noufal and his personal website — identity, tech stack, design system, color palette, typography, project structure, component patterns, coding conventions, and third-party integrations.
---

# Noufal's Personal Website — Full Context

## About Noufal

- **Name**: Noufal Rahman
- **Role**: Full Stack Developer & Creative Thinker
- **Current Job**: Member Technical Staff at **Zoho Corporation**, Madurai, India (Feb 2024 – Present)
- **Past Experience**: Tech Lead at Optigon Ventures, Trainee at Bosch, Intern at C1Exchange, Intern at RMarketing M8
- **Education**:
  - **IIT Madras** — B.S. Data Science and Applications (2020–2025)
  - **GCT Coimbatore** — B.E. Computer Science and Engineering (2020–2024)
- **Technical Skills**:
  - Languages: TypeScript, JavaScript, Java, Python, SQL, Dart
  - Frontend: React, Next.js, Tailwind CSS, Framer Motion, Flutter
  - Backend: Node.js, Express, Spring Boot, PostgreSQL, Firebase
  - Tools: Git, Docker, AWS, Linux, Figma
- **Website URL**: [noufal.dev](https://noufal.dev)
- **Tagline**: "Using 0s and 1s to write my life" / "Building stuff that matters"
- **Hero description**: "Hi, I'm Noufal. I'm a Full Stack Developer & Creative Thinker."

---

## Tech Stack

| Layer        | Technology                                |
|--------------|-------------------------------------------|
| Framework    | **Next.js 16** (App Router)               |
| React        | **React 19**                              |
| Language     | **TypeScript 5**                          |
| Styling      | **Tailwind CSS v4** (PostCSS plugin)      |
| Typography   | `@tailwindcss/typography` plugin          |
| Animations   | **Framer Motion 12**                      |
| Smooth Scroll | **Lenis**                                |
| Icons        | **lucide-react**                          |
| Linter       | **Biome 2.2** (replaces ESLint/Prettier)  |
| CMS          | **Ghost** (headless, for blog posts)      |
| Music        | **Spotify API** (currently playing track) |
| CSS Utility  | `clsx`, `tailwind-merge`                  |
| Code Highlight | **Prism.js**                            |

---

## Design System

### Color Palette

All colors are defined as CSS custom properties in `src/app/globals.css`:

| Token                | Value               | Usage                    |
|----------------------|---------------------|--------------------------|
| `--color-brand-primary` | `#4FFFB0`        | Primary / CTA green      |
| `--color-brand-primary-hover` | `#3DDB93` | Primary hover state      |
| `--color-brand-primary-glow` | `#80FFCE`  | Accent / glow highlights |
| `--color-brand-accent` | `#1C8C6E`         | Secondary green          |
| `--color-bg-dark`    | `#052640`           | Page background          |
| `--color-bg-darker`  | `#02121F`           | Deeper background        |
| `--color-surface`    | `#0B3655`           | Card / surface fill      |
| `--color-surface-glass` | `rgba(11,54,85,0.7)` | Glassmorphism overlay |
| `--color-border`     | `#1E4C6E`           | Subtle borders           |
| `--color-text-main`  | `#F5F9FC`           | Primary text (white-ish) |
| `--color-text-muted` | `#9FBCCF`           | Secondary / muted text   |

**Tailwind Semantic Tokens** (via `@theme inline`):

- `primary` → brand primary green
- `secondary` → brand accent green
- `accent` → brand glow green
- `background` → dark blue bg
- `foreground` → light text
- `surface` / `surface-glass` → card backgrounds
- `text-main` / `text-muted` → text colors

### Typography

| Role     | Font Family | CSS Variable     | Usage                    |
|----------|-------------|------------------|--------------------------|
| Body     | **Manrope** | `--font-body`    | All body text (`font-sans`) |
| Headings | **Outfit**  | `--font-outfit`  | Headings (`font-heading`)  |

Both loaded from Google Fonts in `layout.tsx`.

### Design Principles

- **Dark mode by default** — deep navy/teal palette, no light mode
- **Premium aesthetic** — glassmorphism, gradients, subtle glow effects
- **Decorative blurs** — large `bg-secondary/10 blur-3xl` blobs for depth
- **Rounded corners** — `rounded-lg` to `rounded-2xl` on cards
- **Hover interactions** — border glow, scale transforms, color transitions
- **Framer Motion** — entrance animations (`initial` → `whileInView`/`animate`)
- **Tech/terminal vibe** — monospace subtitles, command-like descriptions (e.g., `shuf -n 7 facts.txt`, `cat /dev/spotify`)

---

## Project Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout (TransitionProvider, Navbar, PageTransitionWrapper, Subscribe, Footer)
│   ├── globals.css         # Design tokens, Tailwind config, prose overrides
│   ├── page.tsx            # Home page (Hero, AtAGlance, FeaturedBlogs)
│   ├── life/page.tsx       # Life page (story-driven chapters: Right now/Spotify, TravelAtlas, ReadsAndWatches)
│   ├── blog/               # Blog listing + [slug] dynamic route
│   └── docs/page.tsx       # Resume/docs page (About, Experience, Education, Skills, Projects)
├── components/
│   ├── home/               # Hero, AtAGlance, FeaturedBlogs
│   ├── life/               # SpotifyWidget, TravelAtlas, ReadsAndWatches
│   ├── blog/               # BlogGrid, Post, LatexRenderer, PrismLoader
│   ├── layout/             # Navbar, Footer, Subscribe
│   └── transition/         # TransitionProvider, TransitionLink
├── utils/
│   ├── ghost.ts            # Ghost CMS API client (blog posts + internal link rewriting)
│   ├── site.ts             # Canonical SITE_URL helper (normalizes prod host to https://noufal.dev)
│   ├── sheets.ts           # Google Sheets CSV fetcher (travel, movies, library, facts)
│   ├── indiaCities.ts      # India city coordinate lookup & SVG Mercator projection
│   ├── spotify.ts          # Spotify auth + currently playing / last played ("use server")
│   ├── tailwind.ts         # cn() utility (clsx + tailwind-merge)
│   ├── actions.ts          # Server actions
│   ├── svg-maps.d.ts       # TypeScript module declaration for @svg-maps/india
│   └── types.d.ts          # Shared type definitions
└── actions/                # Server actions
```

---

## Page Layout

The root `layout.tsx` wraps all pages with:
1. `<TransitionProvider>` — context provider for page transitions (wraps everything)
2. `<Navbar />` — sticky navigation (uses `TransitionLink` for nav items)
3. `<main>` — animated wrapper for page content (fade + slide + blur)
4. `<Subscribe />` — newsletter section
5. `<Footer />` — site footer

All pages use `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` for consistent horizontal containment.

---

## Component Patterns

- **Client components**: Prefix with `"use client"` directive. Used for Framer Motion animations, interactivity, and browser APIs.
- **Server components**: Default. Used for data fetching (Ghost posts, Spotify data).
- **Dynamic imports**: `next/dynamic` for client-only widgets (e.g., `SpotifyWidget`).
- **Card pattern**: `rounded-2xl bg-surface/50 border border-white/10 backdrop-blur-sm hover:border-primary/30 transition-colors` with `p-6`.
- **Section headings**: Icon + title + monospace subtitle (terminal-style command).
- **Skill/tech tags**: `text-xs font-medium text-primary bg-primary/10 px-2.5 py-1 rounded border border-primary/20`.
- **Decorative blobs**: Large `absolute` positioned divs with `bg-secondary/10 blur-3xl`.
- **Animation pattern**: `initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}` with staggered `delay`.
- **Page transitions**: `TransitionProvider` (context) + `PageTransitionWrapper` (AnimatePresence) + `TransitionLink` (drop-in `<a>` replacement). Exit: fade out + slide up + blur. Enter: fade in + slide up from below + unblur. Navbar uses `TransitionLink` instead of `next/link` `Link`.

---

## Coding Conventions

- **Formatter**: Biome — 2-space indent, tabs
- **Linting**: Biome recommended rules + Next.js + React domains
- **Import organization**: Biome auto-organizes imports
- **Path aliases**: `@/` maps to `src/` (configured in `tsconfig.json`)
- **Tailwind v4 syntax**: Use `bg-linear-to-r` instead of `bg-gradient-to-r`
- **CSS-first tokens**: Colors are defined in `globals.css` as CSS vars, then mapped via `@theme inline` for Tailwind
- **No ESLint/Prettier** — Biome handles everything
- **Minimal comments**: Don't add unnecessary JSDoc or explanatory comments; keep only linter directives or genuinely non-obvious invariants
- **Update everything in SKILL.md**: After making changes to a file or a page, make sure it's updated in the SKILL.md file such that the next agent can understand. No need to update the entire changes as a separate thing. For example, if a new page is added, then the knowledge of the page should be there in the SKILL.md file. If some fixes are done, just check if it's necessary to append to the file or to an existing section and handle accordingly.
- **Accessibility (a11y)**: Always ensure all links (`<a>`, `<Link>`, `<TransitionLink>`) and icon-only buttons have discernible accessible text (`aria-label` or visible text) and valid `rel="noopener noreferrer"` on external links to satisfy Lighthouse / PageSpeed Insights audits.
- Always strictly follow the color palette and typography.

---

## Third-Party Integrations

### Ghost CMS (Blog)
- Headless Ghost instance for blog posts (`GHOST_URI`, currently `blog.noufal.dev`)
- API client in `src/utils/ghost.ts` (rewrites internal `blog.noufal.dev/*` links in `post.html` to `/blog/*`)
- Uses JWT auth with `jsonwebtoken` (Admin API authenticates via `Authorization: Ghost <jwt>` without `?key=` in query params; `subscribeMember` attaches optional `note` with IP/geo/referer/user-agent from Vercel headers)
- Newsletter subscription (`src/components/layout/Subscribe.tsx` + `src/utils/actions.ts`) is protected by Cloudflare Turnstile (`NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET`, `TURNSTILE_HOSTNAMES`, `action: "subscribe"`) with explicit widget rendering and token reset on failure
- Featured posts fetched on homepage, full posts on blog pages, `generateStaticParams` + `BlogPosting` JSON-LD on `/blog/[slug]`
- `src/components/blog/LatexRenderer.tsx` renders Ghost post HTML (KaTeX math + re-executes client-navigated `<script>` tags in embedded HTML demos while skipping scripts already executed during SSR)
- Prose styling customized in `globals.css` (images, galleries, iframes, code blocks)

### SEO & Canonical Setup
- `src/utils/site.ts` normalizes `SITE_URL` to `https://noufal.dev` in production (`NODE_ENV === "production"`), stripping trailing slashes and `www.`/`v3.`/`http://` variants
- Per-page `alternates.canonical` set on `/`, `/docs`, `/life`, `/blog`, and `/blog/[slug]` (never inherited from `layout.tsx`)
- `Person` + `WebSite` JSON-LD in `layout.tsx`; `BlogPosting` JSON-LD in `blog/[slug]/page.tsx`
- `sitemap.ts` (`revalidate = 3600`) and `robots.ts` emit canonical `https://noufal.dev` URLs
- `next.config.ts` defines permanent (`308`) redirects for `www.noufal.dev` and `v3.noufal.dev` -> `https://noufal.dev/:path*`

### Spotify API
- Shows currently playing / last played track on the Life page
- Auth flow: client credentials with token caching (1-hour expiry)
- Only 2 files: `src/utils/spotify.ts` (server action with auth + API calls) and `src/components/life/SpotifyWidget.tsx` (receives SSR-preloaded `initialData` from `src/app/life/page.tsx` via `force-dynamic`, with client refresh on track end)

### Google Sheets & Life Page (`src/utils/sheets.ts`, `src/app/life/page.tsx`)
- Editorial flow: `OfflineMode.exe` opening (no section jump-link nav) -> `01 / Right now` (Madurai/Karur cadence + preloaded `SpotifyWidget`) -> `02 / On the map` (`TravelAtlas`) -> `03 / On rotation` (`TopTracks`) -> `04 / Off the clock` (`ReadsAndWatches`), with `Reveal` scroll/entrance animations
- `TravelAtlas`: Interactive India SVG map (`@svg-maps/india`) starting tightly focused on hometown Karur (or automatically starting in route mode framing Karur ↔ current city when `currentLocation` lies outside `KARUR_FOCUS_BOUNDS`) with clickable dotted route arcs and compact off-screen exit badges (hidden place count + direction-rotated arrow, city names in `title`/`aria-label`) that smoothly zoom/pan `viewBox` to frame Karur ↔ destination (clicking an active route or Karur zooms back). Trip cards show only the latest date (`latestDate`) with no `Story` badge; selecting a story destination expands the Ghost blog preview card (`TravelStory` fetched via `getPostBySlug` in `life/page.tsx`) inline inside its city card on both desktop and mobile. Selecting a city from the map (or toggling to Karur) auto-expands the list if hidden and scrolls it to that city card. On desktop and on mobile viewports tall enough to show the map plus ~3 city cards (`MIN_MOBILE_LIST_HEIGHT_PX = 210`), the split atlas sticks beneath the navbar and page scrolling glides the clipped city list underneath via `listY`
- `TopTracks`: Split layout (`03 / On rotation`) showing the top 5 Spotify tracks (`getTopTracks("medium_term", 5)`) as hairline rows with rank, album art, artist · album, and external Spotify link (requires `user-top-read` scope)
- `ReadsAndWatches`: Open stacked layout (`04 / Off the clock`, no card boxes) with a 3-column Cinema grid (`Trailer ↗` opening YouTube in a new tab) and a compact horizontal Reading strip below (OpenLibrary covers with status, rating, and note)

### Image Sources (next.config.ts remote patterns)
- `digitalpress.fra1.cdn.digitaloceanspaces.com` — Ghost CMS images
- `images.unsplash.com` — Unsplash
- `lh3.googleusercontent.com` — Google profile images
- `i.scdn.co` — Spotify album art
- `*-amazon.com` — Amazon media
- `img.youtube.com` — YouTube trailer thumbnails
- `covers.openlibrary.org` — Book covers (Nightstand card)

### Commit instructions
- Add single line commit texts
- Don't add co-author information in commit texts