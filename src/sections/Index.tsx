import { useState, type ReactNode } from "react";
import { ArrowUpRight, BookOpen, Clapperboard, Cloud, Gamepad2, Music, Package, Puzzle, Sparkles, Star, type LucideIcon } from "lucide-react";
import { logoFor, PORT_ART } from "../data";
import { ago, duration, useGameLog, useNow } from "../lib/hooks";
import { LANG_COLOR, useGithub, type Entry, type Repo } from "../lib/github";
import { useLanyard } from "../lib/lanyard";

// ---------------------------------------------------------------- primitives

export function Section({ n, title, count, children, aside }: { n: string; title: string; count?: ReactNode; children: ReactNode; aside?: ReactNode }) {
  return (
    <section aria-label={title} className="scroll-mt-10">
      <header className="mb-3 flex items-baseline gap-3 border-b border-page-fg/10 pb-3">
        <span className="font-pixel text-2xl leading-none text-bar">{n}</span>
        <h2 className="text-[15px] font-semibold tracking-tight">{title}</h2>
        {aside}
        <span className="ml-auto font-mono text-xs text-page-fg/35">{count}</span>
      </header>
      {children}
    </section>
  );
}

// the dotted line between a name and its value. fill (0-1) inks the dots up to
// that point, so the leader doubles as a bar
function Leader({ fill }: { fill?: number }) {
  return (
    <span className="leader relative mx-2 min-w-6 flex-1 self-end" aria-hidden="true">
      {fill !== undefined && <span className="leader leader-fill absolute inset-y-0 left-0" style={{ width: `${Math.max(4, fill * 100)}%` }} />}
    </span>
  );
}

function Pill({ tone, children }: { tone: "live" | "warn" | "mute"; children: ReactNode }) {
  const c = { live: "text-[#3ddc84] bg-[#3ddc84]/10", warn: "text-[#f0b232] bg-[#f0b232]/10", mute: "text-page-fg/50 bg-page-fg/[0.06]" }[tone];
  return <span className={`shrink-0 rounded px-1.5 py-px font-mono text-[10px] lowercase ${c}`}>{children}</span>;
}

const GLYPHS: [RegExp, LucideIcon][] = [
  [/music|song|audio/i, Music],
  [/movie|tv|anime|film/i, Clapperboard],
  [/manga|book|read/i, BookOpen],
  [/\bai\b|goose|gpt/i, Sparkles],
  [/cloud|stream|nimbus|stratus/i, Cloud],
  [/roblox|game|blox/i, Gamepad2],
  [/extension|plugin|sapphire/i, Puzzle],
];

function Logo({ name, href, hint = "" }: { name: string; href?: string; hint?: string }) {
  const [broken, setBroken] = useState(false);
  let src = logoFor(name);
  if (!src && href && !/github\.com/.test(href)) {
    try {
      src = `https://www.google.com/s2/favicons?domain=${new URL(href).hostname}&sz=64`;
    } catch {}
  }
  if (src && !broken)
    return (
      <img
        src={src}
        alt=""
        loading="lazy"
        // google answers unknown sites with a generic 16px globe, not a 404
        onLoad={(e) => src!.includes("google.com/s2") && e.currentTarget.naturalWidth <= 16 && setBroken(true)}
        onError={() => setBroken(true)}
        className="size-5 shrink-0 rounded object-contain"
      />
    );
  const G = GLYPHS.find(([re]) => re.test(`${name} ${hint}`))?.[1] ?? Package;
  return (
    <span className="grid size-5 shrink-0 place-items-center rounded bg-page-fg/[0.08] text-page-fg/70">
      <G className="size-3" strokeWidth={2.4} />
    </span>
  );
}

type RowProps = { href?: string; lead: ReactNode; name: ReactNode; tags?: ReactNode; value: ReactNode; sub?: ReactNode; fill?: number };

function Row({ href, lead, name, tags, value, sub, fill }: RowProps) {
  const body = (
    <>
      <span className="flex items-center gap-3">
        {lead}
        <span className="row-name flex min-w-0 items-center gap-2 font-medium">
          <span className="truncate">{name}</span>
          {tags}
          {href && <ArrowUpRight className="row-arrow size-3.5 shrink-0" />}
        </span>
        <Leader fill={fill} />
        <span className="shrink-0 font-mono text-xs text-page-fg/50">{value}</span>
      </span>
      {sub && <span className="mt-0.5 block truncate pl-8 text-[13px] text-page-fg/45">{sub}</span>}
    </>
  );
  const cls = "row block rounded-md px-2 py-2 -mx-2";
  return href ? (
    <a href={href} target="_blank" rel="noreferrer" className={cls}>
      {body}
    </a>
  ) : (
    <div className={cls}>{body}</div>
  );
}

const host = (href?: string) => {
  try {
    return href ? new URL(href).hostname.replace(/^www\./, "") : "";
  } catch {
    return "";
  }
};

// ---------------------------------------------------------------- sections

export function Projects() {
  const { readme } = useGithub();
  const list = readme.projects;
  return (
    <Section n="01" title="projects" count={list.length}>
      {list.map((e) => {
        const big = /own|found/i.test(e.role ?? "");
        return (
          <Row
            key={e.name + e.href}
            href={e.href}
            lead={<Logo name={e.name} href={e.href} />}
            name={e.name}
            value={e.role ? <span className={big ? "text-bar" : ""}>{e.role}</span> : host(e.href)}
          />
        );
      })}
    </Section>
  );
}

function langStats(repos: Repo[]) {
  const counts = new Map<string, number>();
  for (const r of repos) if (!r.fork && r.language) counts.set(r.language, (counts.get(r.language) ?? 0) + 1);
  const total = [...counts.values()].reduce((a, b) => a + b, 0) || 1;
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([lang, n]) => ({ lang, share: n / total }));
}

function CodeRow({ e, repo }: { e: Entry; repo?: Repo }) {
  const now = useNow(60_000);
  const dead = /deprecat/i.test(e.blurb ?? "") || repo?.archived;
  const desc = repo?.description || e.blurb;
  const org = !repo && /github\.com\/[^/]+\/?$/.test(e.href ?? "");
  return (
    <Row
      href={e.href}
      lead={<Logo name={e.name} href={e.href} hint={`${e.blurb ?? ""} ${repo?.description ?? ""}`} />}
      name={e.name}
      tags={dead ? <Pill tone="warn">{repo?.archived ? "archived" : "deprecated"}</Pill> : org ? <Pill tone="mute">org</Pill> : repo?.fork ? <Pill tone="mute">fork</Pill> : null}
      value={
        repo ? (
          <span className="flex items-center gap-3">
            {repo.language && (
              <span className="hidden items-center gap-1.5 sm:flex">
                <span className="size-2 rounded-full" style={{ background: LANG_COLOR[repo.language] ?? "#888" }} />
                {repo.language.toLowerCase()}
              </span>
            )}
            <span className="flex items-center gap-1 text-page-fg/80">
              <Star className="size-3" />
              {repo.stargazers_count}
            </span>
          </span>
        ) : (
          (e.blurb ?? "")
        )
      }
      sub={
        <>
          {desc}
          {repo && <span className="font-mono text-[11px] text-page-fg/30"> · pushed {ago(now - Date.parse(repo.pushed_at))}</span>}
        </>
      }
    />
  );
}

export function Code() {
  const { readme, repos, followers } = useGithub();
  const [more, setMore] = useState(false);
  const byName = new Map(repos.map((r) => [r.name.toLowerCase(), r]));
  const listed = new Set(readme.apis.map((e) => e.name.toLowerCase()));
  const rest = repos
    .filter((r) => !r.fork && !listed.has(r.name.toLowerCase()) && r.name.toLowerCase() !== "x8rr")
    .sort((a, b) => b.stargazers_count - a.stargazers_count);
  const stars = repos.filter((r) => !r.fork).reduce((a, r) => a + r.stargazers_count, 0);
  const langs = langStats(repos);

  return (
    <Section n="02" title="apis & libs" count={readme.apis.length}>
      {repos.length > 0 && (
        <div className="mb-4">
          <p className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-page-fg/45">
            <span>
              <span className="text-page-fg">{stars}</span> stars
            </span>
            <span>
              <span className="text-page-fg">{repos.length}</span> repos
            </span>
            {followers !== null && (
              <span>
                <span className="text-page-fg">{followers}</span> followers
              </span>
            )}
          </p>
          <div className="mt-2.5 flex h-1 gap-0.5 overflow-hidden rounded-full">
            {langs.map((l) => (
              <span key={l.lang} title={`${l.lang} ${Math.round(l.share * 100)}%`} style={{ flexGrow: l.share, background: LANG_COLOR[l.lang] ?? "#888" }} />
            ))}
          </div>
          <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[11px] text-page-fg/40">
            {langs.slice(0, 5).map((l) => (
              <span key={l.lang} className="flex items-center gap-1.5">
                <span className="size-1.5 rounded-full" style={{ background: LANG_COLOR[l.lang] ?? "#888" }} />
                {l.lang.toLowerCase()} {Math.round(l.share * 100)}%
              </span>
            ))}
          </p>
        </div>
      )}

      {readme.apis.map((e) => (
        <CodeRow key={e.href ?? e.name} e={e} repo={byName.get(e.name.toLowerCase())} />
      ))}

      {rest.length > 0 && (
        <>
          {more &&
            rest.map((r) => <CodeRow key={r.name} e={{ name: r.name, href: r.html_url }} repo={r} />)}
          <button type="button" onClick={() => setMore(!more)} className="mt-2 font-mono text-xs text-page-fg/45 transition hover:text-page-fg">
            {more ? "− fewer" : `+ ${rest.length} more on github`}
          </button>
        </>
      )}
    </Section>
  );
}

export function Ports() {
  const { readme } = useGithub();
  return (
    <Section n="03" title="webports" count={readme.ports.length}>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {readme.ports.map((e) => {
          const art = PORT_ART.find(([re]) => re.test(e.name))?.[1];
          const wip = /wip|progress/i.test(`${e.role ?? ""} ${e.blurb ?? ""}`) || !e.href;
          const body = (
            <>
              {art ? (
                <img src={art} alt="" loading="lazy" className="aspect-[21/9] w-full object-cover transition duration-700 ease-out group-hover:scale-105" />
              ) : (
                <span className="grid aspect-[21/9] w-full place-items-center bg-page-fg/5 font-pixel text-3xl text-page-fg/30">{e.name}</span>
              )}
              <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
              <span className="absolute inset-x-3 bottom-2.5 flex items-center justify-between gap-2 text-white">
                <span className="truncate font-semibold">{e.name}</span>
                <Pill tone={wip ? "warn" : "live"}>{wip ? "wip" : "playable"}</Pill>
              </span>
            </>
          );
          const cls = "group relative block overflow-hidden rounded-lg border border-page-fg/10";
          return e.href ? (
            <a key={e.name} href={e.href} target="_blank" rel="noreferrer" className={cls}>
              {body}
            </a>
          ) : (
            <div key={e.name} className={`${cls} opacity-80`}>
              {body}
            </div>
          );
        })}
      </div>
    </Section>
  );
}

function GameIcon({ src, name }: { src: string | null; name: string }) {
  const [broken, setBroken] = useState(false);
  if (!src || broken) return <span className="grid size-5 shrink-0 place-items-center rounded bg-page-fg/10 text-[10px] font-bold">{name[0]}</span>;
  return <img src={src} alt="" onError={() => setBroken(true)} className="size-5 shrink-0 rounded object-cover" />;
}

export function Games() {
  const { games } = useLanyard();
  const log = useGameLog();
  const now = useNow(1000);

  // fold the live session into the recorded totals so the bars move while playing
  const top = (log?.top ?? []).map((t) => ({ ...t }));
  for (const g of games) {
    const start = log?.live.find((l) => l.name === g.name)?.start ?? g.start;
    if (!start) continue;
    const t = top.find((x) => x.name === g.name);
    if (t) t.ms += now - start;
    else top.push({ name: g.name, icon: g.icon, ms: now - start, sessions: 0, last: now });
  }
  top.sort((a, b) => b.ms - a.ms);
  const shown = top.slice(0, 6);
  const max = shown[0]?.ms ?? 1;
  if (!shown.length) return null;

  return (
    <Section
      n="04"
      title="most played"
      count={log?.since ? `since ${new Date(log.since).toLocaleDateString("en-US", { month: "short", year: "numeric" }).toLowerCase()}` : undefined}
    >
      {shown.map((t) => {
        const live = games.some((g) => g.name === t.name);
        return (
          <Row
            key={t.name}
            lead={<GameIcon src={t.icon} name={t.name} />}
            name={t.name}
            tags={live ? <Pill tone="live">playing</Pill> : null}
            fill={t.ms / max}
            value={<span className="tabular-nums text-page-fg/80">{duration(t.ms)}</span>}
          />
        );
      })}
    </Section>
  );
}
