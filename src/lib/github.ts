import { useEffect, useState } from "react";
import { GITHUB } from "../data";
// snapshot of the readme, used until the live one has loaded once
import fallbackMd from "../readme.fallback.md?raw";

// everything on the projects / code / webports tabs comes from the github
// profile readme (github.com/x8rr/x8rr), so editing that list edits the site.
// repo stats (stars, language, last push) come from the public api. both are
// cached in localStorage and refreshed in the background, so a visit paints
// instantly and a readme edit shows up within a few minutes

export type Entry = {
  name: string;
  href?: string;
  // "(owner)" after a link, or the "- description" after it
  role?: string;
  blurb?: string;
};

export type Readme = {
  tagline: string;
  projects: Entry[];
  apis: Entry[];
  ports: Entry[];
};

export type Repo = {
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  pushed_at: string;
  archived: boolean;
  fork: boolean;
  topics?: string[];
};

export type GithubData = {
  readme: Readme;
  repos: Repo[];
  followers: number | null;
};

const ITEM = /^\s*[-*]\s+(?:\[([^\]]+)\]\(([^)\s]+)\)|([^()]+?))\s*(?:\(([^)]+)\))?\s*(?:[-–—:]\s*(.+))?\s*$/;

export function parseReadme(md: string): Readme {
  const out: Readme = { tagline: "", projects: [], apis: [], ports: [] };
  let bucket: Entry[] | null = null;
  let intro = true;

  for (const line of md.split("\n")) {
    const h = line.match(/^#{2,6}\s+(.+)/);
    if (h) {
      intro = false;
      const t = h[1].toLowerCase();
      bucket = /port/.test(t) ? out.ports : /api|lib/.test(t) ? out.apis : /project|own|help/.test(t) ? out.projects : null;
      continue;
    }
    if (/^#\s/.test(line)) continue;
    if (intro && line.trim() && !out.tagline) {
      out.tagline = line.trim().replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
      continue;
    }
    const m = bucket && line.match(ITEM);
    if (!m) continue;
    const [, label, href, plain, paren, rest] = m;
    const name = (label ?? plain ?? "").trim();
    if (!name) continue;
    // the label sometimes says owner/repo; the link is the source of truth
    const gh = href?.match(/github\.com\/[^/]+\/([^/#?]+)/);
    bucket!.push({
      name: gh ? gh[1] : name.replace(/^[\w.-]+\//, ""),
      href,
      role: paren?.trim(),
      blurb: rest?.trim(),
    });
  }
  return out;
}

const FALLBACK = parseReadme(fallbackMd);
const KEY = "x8r:gh:v1";
const TTL = 10 * 60 * 1000;

type Cached = GithubData & { t: number };

function readCache(): Cached | null {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return c && Array.isArray(c.repos) ? c : null;
  } catch {
    return null;
  }
}

let req: Promise<GithubData> | null = null;

function load(prev: Cached | null): Promise<GithubData> {
  const json = (u: string) => fetch(u).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  return Promise.all([
    fetch(`https://raw.githubusercontent.com/${GITHUB}/${GITHUB}/HEAD/README.md`)
      .then((r) => (r.ok ? r.text() : null))
      .catch(() => null),
    json(`https://api.github.com/users/${GITHUB}/repos?per_page=100&sort=pushed`),
    json(`https://api.github.com/users/${GITHUB}`),
  ]).then(([md, repos, user]) => {
    // a rate-limited or failed piece keeps what we had before
    const data: GithubData = {
      readme: md ? parseReadme(md) : (prev?.readme ?? FALLBACK),
      repos: Array.isArray(repos) ? repos : (prev?.repos ?? []),
      followers: typeof user?.followers === "number" ? user.followers : (prev?.followers ?? null),
    };
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...data, t: Date.now() }));
    } catch {}
    return data;
  });
}

export function useGithub(): GithubData {
  const [data, setData] = useState<GithubData>(() => readCache() ?? { readme: FALLBACK, repos: [], followers: null });
  useEffect(() => {
    let alive = true;
    const cached = readCache();
    if (cached && Date.now() - cached.t < TTL) return;
    req ??= load(cached);
    req.then((d) => alive && setData(d));
    return () => {
      alive = false;
    };
  }, []);
  return data;
}

export const LANG_COLOR: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  HTML: "#e34c26",
  CSS: "#663399",
  Python: "#3572a5",
  "C++": "#f34b7d",
  Svelte: "#ff3e00",
  Rust: "#dea584",
  Go: "#00add8",
  Lua: "#000080",
  Luau: "#00a2ff",
};
