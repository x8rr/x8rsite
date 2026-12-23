# x8r.dev

Vite + React + Tailwind + Motion.

One narrow, dark column: pfp, a short intro, what's happening right now, then one-line lists of projects, code, webports and games.

```sh
bun install
bun dev      # http://localhost:5173
bun run build  # -> dist/
```

Live bits:

- **pfp**: pulled straight from GitHub (`avatars.githubusercontent.com/u/<id>`), so changing it on GitHub changes it here. The page's greys are tinted by the Discord Nitro profile theme; without one, the tint (and the 88x31) comes from the pfp (`scripts/button/palette.mjs`).
- **profile cosmetics**: status, avatar decoration, server tag and badges come from your Discord profile via Lanyard.
- **discord / spotify / games**: [Lanyard](https://github.com/Phineas/lanyard) websocket, with synced lyrics by [am-lyrics](https://github.com/binimum/am-lyrics), lazy-loaded while a song plays (its Spicy Lyrics source is switched off by `patches/`, since that SDK can pop a captcha).
- **projects / apis / webports**: parsed from the github profile readme ([x8rr/x8rr](https://github.com/x8rr/x8rr)) at runtime (`src/lib/github.ts`), so editing that readme edits the site. `## ...projects...`, `## ...apis/libs...` and `## ...webports...` headings map to the sections; `- [name](link) (role)` or `- [name](link) - blurb` per line. a `# some text [name](link)` line above the first section shows up as the news line under "right now". repo stats (stars, language, last push) come from the github api; logos/cover art by name live in `src/data.ts`. cached in localStorage for 10 min, with `src/readme.fallback.md` as the first-visit fallback.
- **view counter + game history**: the `counter` worker in `workers/counter` (`counter.x8r.dev`). It polls Lanyard every minute on a cron and records game sessions + total playtime into a Durable Object; the site reads them from `/games`.
