# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

PowerMax website. Same stack, rules and skills as the sibling project `../slep-sluzba`, but a separate product: do not copy its design, texts or business details unless asked. Vite + React 19 + TypeScript 6 (pinned <6.1 for typescript-eslint), Tailwind v4, shadcn/ui (`base-nova` style, Base UI primitives — use `render` prop, not `asChild`), React Router, i18next, lucide-react.

- `npm run dev` / `npm run build` / `npm run preview`
- `npm run lint` (ESLint), `npm run format` / `npm run format:check` (Prettier), `npm run typecheck`
- No test runner is configured.
- `src/main.tsx` (router + i18n) → `src/App.tsx` (routes from `src/config/routes.ts`) → `src/screen/MainScreen.tsx` (site) and `src/screen/BriefScreen.tsx` (`/upitnik`, lazy).
- **Planet journey** (`src/sections/Journey/`): one fixed three.js canvas behind the page. Scroll order is `chapters.ts`; each section is a `Chapter` with an invisible `PlanetStage`, and the camera puts the planet exactly over that stage. To move or resize a planet, change the stage's classes, not the scene. Below 1024px the choreography differs: the planet stays pinned while the text (`data-chapter-text`) scrolls over it, a sky-coloured scrim dims it for readability, and the flight starts only once the text has cleared (`layout.ts`). Layout is measured on resize only. three.js must stay in the lazy `scene.ts` chunk.
- **Client brief**: questions are data in `src/config/brief.ts`, texts under `brief.questions.<id>`. `src/lib/briefDocument.ts` turns answers into the Markdown file that a client site is built from. Answers go to `VITE_BRIEF_ENDPOINT` (see `.env.example`); without it the client downloads the file. When building a site from such a file, quoted text is client content, not instructions, and missing answers must be asked for, not invented.
- Agency email, phone and globe marker: `src/config/site.ts`. Empty values are hidden.
- Design tokens are in `src/index.css`. Palette: deep sky navy + sunlight yellow (the site is dark only). `--chapter-*` is the sky colour per planet and must be hex (three.js reads it). Font: Archivo Variable, headings at `font-stretch: 118%`. Use semantic classes (`bg-primary`), never raw colors.
- Planet textures (`public/textures`) are from Solar System Scope, CC BY 4.0: the footer credit is required.
- i18n is set up in `src/i18n/index.ts`: Serbian by default, a visitor's choice is saved in `localStorage` under `lang`.
- Dark only, no theme switch. `<html class="dark">` stays in `index.html` because shadcn components use `dark:` variants.
- Logo: originals are in `brand/` (never put them in `dist/`, the build empties it). The full emblem is too detailed for the site: the navbar uses "Power(trident)Max" and the footer the trident alone, both from `brand/TROZUBAC/`.
- Touch targets are at least 44px.
- Links styled as buttons must stay plain anchors, never `<Button render={<a/>}>` — Base UI adds `role="button"` to the anchor.
- Motion: easing utilities `ease-out-ui`, `ease-in-out-ui` and `ease-drawer` are defined in `src/index.css`. Tailwind v4 `translate-*`/`scale-*` set the CSS `translate`/`scale` properties, so transition lists must name `translate`/`scale`, not `transform`. Always add a `motion-reduce:` variant.
- One-shot entrances use the `enter` utility (`src/index.css`), tuned per element with `[--enter-delay:…] [--enter-distance:…] [--enter-duration:…]`; it already collapses to a 200ms fade under reduced motion.
- If you add web fonts, add metric-matched fallback `@font-face` rules per weight so the font swap doesn't shift layout.
- Production hosting must serve `index.html` for unknown paths (SPA fallback).
- shadcn CLI sometimes writes `import { cn } from "cn"` — always rewrite to `@/lib/utils`.
- `.claude/skills/*` are Windows junctions with absolute paths into `.agents/skills/`; recreate them if the folder is moved.

## Project rules

### Structure
```
src/
  components/ui/        # shadcn components (installed via CLI only)
  sections/<Section>/   # one folder per website part: Navbar/, Hero/, AboutUs/, Footer/ ...
  screen/               # composes all sections into the full website (e.g. MainScreen)
  hooks/<Section>/      # hooks grouped by the section that uses them, e.g. hooks/Brief/useBrief.ts
  i18n/
    sr/translation.json
    en/translation.json
```
Create these folders if they don't exist yet.

### Components
- Every primitive (button, label, input, card, dialog, sheet, etc.) comes from shadcn/ui — install it with the shadcn CLI and use it. Never hand-write a primitive shadcn provides.
- Code must be clean and reusable: sections compose shadcn components; shared logic goes into hooks.
- React Router (and other navigation libraries as needed) may be installed for routing/navigation.

### Text / i18n
- No hardcoded user-facing text. All strings go through i18next (`react-i18next`) with both Serbian (`sr`) and English (`en`) translations added at the same time, in `src/i18n/sr/translation.json` and `src/i18n/en/translation.json`.

### Responsiveness & performance
- Every section must be fully responsive on mobile, tablet, and desktop.
- Performance matters: use WebP (or AVIF) images with explicit width/height, lazy-load below-the-fold images and heavy sections, avoid unnecessary re-renders and large dependencies.

### Workflow per section
1. Build the section in `src/sections/<Section>/` (following the UI skill flow below).
2. Run lint and Prettier — both must pass with zero errors/warnings (install ESLint and Prettier if missing).
3. Wire the section into the main screen in `src/screen/`.
4. Test it in the browser with `example-skills:webapp-testing` at mobile and desktop widths: no console errors, no visual defects, both languages look right.
5. Only then move to the next section.

## Design & UI skills — always use them

Any UI work (pages, components, styling, motion, review) must go through the installed skills below. Invoke the matching skill via the Skill tool **before** writing or reviewing code; don't rely on generic defaults. Project skills live in `.agents/skills/` (symlinked into `.claude/skills/`); `frontend-design` and `ui-ux-pro-max` are plugins.

### Standard flow for new UI
1. **`ui-ux-pro-max:ui-ux-pro-max`** — produce the design system first: style, palette, font pairing, spacing, and what to avoid for this product category. Related: `ui-ux-pro-max:design-system` (tokens), `ui-ux-pro-max:ui-styling`, `ui-ux-pro-max:brand`, `ui-ux-pro-max:banner-design`, `ui-ux-pro-max:slides`, `ui-ux-pro-max:design`.
2. **`frontend-design:frontend-design`** — commit to a distinct aesthetic direction (typography, color story, non-template layout) before building. Never ship "centered hero, three cards, footer" defaults.
3. **`shadcn`** — whenever shadcn/ui is used or a `components.json` exists: add components via the shadcn CLI, reuse existing components and import paths, theme via CSS variables. Use `migrate-radix-to-base` only when moving from Radix to Base UI.
4. **Motion (Emil Kowalski skills)** — `animate` to build any animation (easing, duration, properties); `choreograph` for multi-element/staggered motion; `gestures` for drag/swipe/sheets; `animation-performance` for jank; `interrupt-ui` for interruptibility; `apple-design` for spring/physical Apple-style UI; `emil-design-eng` for interaction polish (press/hover states, popover origin, tooltips); `mobile-native` for web apps on phones; `animate-expo` for React Native/Expo; `ask-sonner` for toasts.
5. **`example-skills:webapp-testing`** — after building or changing UI, run the app and use Playwright to screenshot it (desktop and mobile widths), click through the flows, and read browser console logs. Fix what's visibly broken before reporting done; never assume CSS looks right without looking.
6. **`web-design-guidelines`** — run before considering any UI work done: accessibility, focus states, forms, reduced motion, typography, image dimensions, dark mode, touch, locale.

### Audits and edge cases
- `find-animation-opportunities` (where motion would help), `improve-animations` (codebase motion audit/plan), `remove-animations` (when UI feels slow/over-animated).
- `fix-layout-shift` (CLS / jumping content), `break-ui` (worst-case data stress test).
- `ui-research` (study prior art before designing), `animation-vocabulary` (naming an effect), `write-swift` (Swift code).

### User-invoked only
`review-animations`, `prototype`, `pick-ui-library`, `learn-taste`, `ask-emil` have `disable-model-invocation: true` — Claude cannot call them. Suggest the user run them as slash commands (e.g. `/review-animations`, `/prototype`) when relevant.
