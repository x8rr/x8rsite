import { useState, type ReactNode } from "react";
import { List, Row } from "../components/List";
import Logo from "../components/Logo";
import { PORT_ART, splitName } from "../data";
import { duration, useGameLog, useNow } from "../lib/hooks";
import { useGithub, type Entry, type Repo } from "../lib/github";
import { useLanyard } from "../lib/lanyard";

function Section({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section id={title}>
      <div className="mb-2 flex flex-wrap justify-between gap-x-6">
        <h2>{title}</h2>
        {aside && <p>{aside}</p>}
      </div>
      {children}
    </section>
  );
}

// what to say next to a project: its role and old name, else where it lives
function about(e: Entry, name: string, alias?: string) {
  if (e.role || alias) return [e.role, alias].filter(Boolean).join(", ");
  if (!e.href) return "";
  const host = new URL(e.href).hostname.replace(/^www\./, "");
  return host === name || /^(github\.com|cdn\.jsdelivr\.net)$/.test(host) ? "" : host;
}

export function Projects() {
  const { projects } = useGithub().readme;
  return (
    <Section title="projects">
      <List className="grid sm:grid-cols-2">
        {projects.map((e) => {
          const [name, alias] = splitName(e.name);
          return (
            <Row key={e.name + e.href} href={e.href}>
              <Logo name={e.name} href={e.href} />
              <span className="shrink-0 font-medium text-fg">{name}</span>
              <span className="truncate">{about(e, name, alias)}</span>
            </Row>
          );
        })}
      </List>
    </Section>
  );
}

function RepoRow({ e, repo }: { e: Entry; repo?: Repo }) {
  const flag = repo?.archived ? "archived" : /deprecat/i.test(e.blurb ?? "") ? "deprecated" : null;
  const desc = [flag, repo?.description || e.blurb].filter(Boolean).join(", ");
  return (
    <Row href={e.href}>
      <span className="flex min-w-0 flex-1 flex-col sm:flex-row sm:gap-2.5">
        <span className="shrink-0 font-medium text-fg">{e.name}</span>
        <span className="line-clamp-2 sm:line-clamp-1" title={desc}>
          {desc}
        </span>
      </span>
      {repo && (
        <span className="shrink-0 self-start tabular-nums" aria-label={`${repo.stargazers_count} stars`}>
          {repo.stargazers_count} ★
        </span>
      )}
    </Row>
  );
}

const FIRST = 6;

export function Code() {
  const { readme, repos, extra, followers } = useGithub();
  const [more, setMore] = useState(false);
  const byName = new Map([...repos, ...extra].map((r) => [r.name.toLowerCase(), r]));
  const listed = new Set(readme.apis.map((e) => e.name.toLowerCase()));
  const own = repos.filter((r) => !r.fork);
  const rest = own
    .filter((r) => !listed.has(r.name.toLowerCase()) && r.name.toLowerCase() !== "x8rr")
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .map((r): Entry => ({ name: r.name, href: r.html_url }));
  const all = [...readme.apis, ...rest];
  const stars = own.reduce((a, r) => a + r.stargazers_count, 0);

  return (
    <Section title="code" aside={repos.length > 0 && `${stars} stars${followers === null ? "" : `, ${followers} followers`}`}>
      <List>
        {(more ? all : all.slice(0, FIRST)).map((e) => (
          <RepoRow key={e.href ?? e.name} e={e} repo={byName.get(e.name.toLowerCase())} />
        ))}
      </List>
      {all.length > FIRST && (
        <button type="button" onClick={() => setMore(!more)} aria-expanded={more} className="link mt-3 cursor-pointer">
          {more ? "show less" : `show all ${all.length}`}
        </button>
      )}
    </Section>
  );
}

export function Ports() {
  const { ports } = useGithub().readme;
  return (
    <Section title="webports">
      <div className="mt-4 grid gap-x-4 gap-y-6 sm:grid-cols-2">
        {ports.map((e) => {
          const art = PORT_ART.find(([re]) => re.test(e.name))?.[1];
          const Tag = e.href ? "a" : "div";
          return (
            <Tag key={e.name} href={e.href} target="_blank" rel="noreferrer" className="group">
              {art && (
                <span className="block overflow-hidden rounded-lg">
                  <img
                    src={art}
                    alt=""
                    loading="lazy"
                    className={`aspect-[8/3] w-full object-cover transition-transform duration-500 ease-out group-[a]:group-hover:scale-[1.04] ${e.href ? "" : "opacity-50 grayscale"}`}
                  />
                </span>
              )}
              <span className="mt-2.5 flex justify-between gap-4">
                <span className="font-medium text-fg">{splitName(e.name)[0]}</span>
                <span className="group-[a]:group-hover:text-fg">{e.href ? "play" : "in progress"}</span>
              </span>
            </Tag>
          );
        })}
      </div>
    </Section>
  );
}

export function Games() {
  const { games } = useLanyard();
  const log = useGameLog();
  const now = useNow(1000);

  // fold the live session into the recorded totals so it grows while playing
  const top = (log?.top ?? []).map((t) => ({ ...t }));
  for (const g of games) {
    const start = log?.live.find((l) => l.name === g.name)?.start ?? g.start;
    if (!start) continue;
    const t = top.find((x) => x.name === g.name);
    if (t) t.ms += now - start;
    else top.push({ name: g.name, icon: g.icon, ms: now - start, sessions: 0, last: now });
  }
  top.sort((a, b) => b.ms - a.ms);
  const shown = top.slice(0, 5);
  if (!shown.length) return null;

  return (
    <Section title="games" aside={log?.since && `since ${new Date(log.since).toLocaleDateString("en-US", { month: "long", year: "numeric" }).toLowerCase()}`}>
      <List>
        {shown.map((t) => (
          <Row key={t.name}>
            <Logo name={t.name} src={t.icon} />
            <span className="truncate font-medium text-fg">{t.name}</span>
            {games.some((g) => g.name === t.name) && <span className="shrink-0 text-[#3ddc84]">playing</span>}
            <span className="ml-auto shrink-0 tabular-nums">{duration(t.ms)}</span>
          </Row>
        ))}
      </List>
    </Section>
  );
}
