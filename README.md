# x8r.dev

Vite + React + Tailwind + Motion.

```sh
bun install
bun dev      # http://localhost:5173
bun run build  # -> dist/
```

Live bits:

- **pfp**: pulled straight from GitHub (`avatars.githubusercontent.com/u/<id>`), so changing it on GitHub changes it here. The click-to-enter splash turns it into ASCII art on the fly, and the banner colour is sampled from it (or from the album art while music is playing). With no Discord Nitro profile theme set, the whole site theme (and the 88x31) takes its two colours from the pfp instead (`scripts/button/palette.mjs`).
- **profile cosmetics**: avatar decoration, server tag, name colours and badges come from your Discord profile via Lanyard.
- **discord / spotify / games**: [Lanyard](https://github.com/Phineas/lanyard) websocket, with synced lyrics from [lrclib](https://lrclib.net).
- **projects / apis / webports**: parsed from the github profile readme ([x8rr/x8rr](https://github.com/x8rr/x8rr)) at runtime (`src/lib/github.ts`), so editing that readme edits the site. `## ...projects...`, `## ...apis/libs...` and `## ...webports...` headings map to the sections; `- [name](link) (role)` or `- [name](link) - blurb` per line. repo stats (stars, language, last push) come from the github api; logos/cover art by name live in `src/data.ts`. cached in localStorage for 10 min, with `src/readme.fallback.md` as the first-visit fallback.
- **view counter + game history**: the `counter` worker in `workers/counter` (`counter.x8r.dev`). It polls Lanyard every minute on a cron and records game sessions + total playtime into a Durable Object; the site reads them from `/games`.
