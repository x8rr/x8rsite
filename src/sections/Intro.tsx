import type { ReactNode } from "react";
import Logo from "../components/Logo";
import { LastPlayed, Playing, Track } from "../components/NowPlaying";
import { STATUS } from "../components/status";
import { avatar, DISCORD_ID, GITHUB, LEARNING, SOCIALS, STACK } from "../data";
import { ago, useDiscordProfile, useNow } from "../lib/hooks";
import { useLanyard } from "../lib/lanyard";
import { useGithub, type Repo } from "../lib/github";

const Out = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer" className="link">
    {children}
  </a>
);

// a project named mid-sentence, with its logo
const Mention = ({ name, href }: { name: string; href: string }) => (
  <a href={href} target="_blank" rel="noreferrer" className="group whitespace-nowrap font-medium text-fg">
    <Logo name={name} href={href} className="mr-1.5 inline-block size-[0.95em] align-[-0.12em]" />
    <span className="group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">{name}</span>
  </a>
);

// the pfp the way discord draws it: decoration at 1.2x, status in the corner
function Pfp() {
  const { decoration, status } = useLanyard();
  const s = STATUS[status];
  return (
    <div className="relative size-20">
      <img src={avatar(160)} alt="x8r's avatar" className="size-full rounded-full object-cover" />
      {decoration && <img src={decoration} alt="" className="pointer-events-none absolute -inset-[10%] size-[120%] max-w-none" />}
      <span role="img" aria-label={`${s.label} on discord`} title={s.label} className="absolute bottom-0 right-0 size-5 rounded-full border-4 border-page" style={{ background: s.color }} />
    </div>
  );
}

const Fact = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex gap-4">
    <dt className="w-24 shrink-0">{label}</dt>
    <dd className="min-w-0 flex-1 break-words">{children}</dd>
  </div>
);

function Now() {
  const p = useLanyard();
  const dc = useDiscordProfile(DISCORD_ID);
  const { readme, repos, extra } = useGithub();
  const now = useNow(60_000);
  const badges = dc?.badges.length ? dc.badges : p.badges;
  const last = [...repos, ...extra]
    .filter((r) => !r.fork && r.name.toLowerCase() !== GITHUB)
    .reduce<Repo | null>((a, r) => (!a || r.pushed_at > a.pushed_at ? r : a), null);
  const game = p.games[0];

  return (
    <section>
      <h2 className="mb-4">right now</h2>
      <dl className="space-y-2.5">
        <Fact label="discord">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-fg">@{p.username}</span>
            {dc?.pronouns && <span>{dc.pronouns}</span>}
            {p.tag && (
              <span className="flex items-center gap-1">
                <img src={p.tag.badge} alt="" className="size-4" />
                {p.tag.text}
              </span>
            )}
            {badges.length > 0 && (
              <span className="flex gap-1.5">
                {badges.map((b) => (
                  <img key={b.label} src={b.icon} alt={b.label} title={b.label} className="size-[18px]" />
                ))}
              </span>
            )}
          </span>
        </Fact>
        {p.custom && (
          <Fact label="status">
            <span className="text-fg">
              {p.custom.emoji} {p.custom.text}
            </span>
          </Fact>
        )}
        <Fact label={game ? "playing" : "last played"}>{game ? <Playing g={game} /> : <LastPlayed />}</Fact>
        {last && (
          <Fact label="last push">
            <Out href={last.html_url}>{last.name}</Out>, {ago(now - Date.parse(last.pushed_at))}
          </Fact>
        )}
        {readme.news && (
          <Fact label="news">
            <Out href={readme.news.href}>{readme.news.text}</Out>
          </Fact>
        )}
      </dl>
      {p.spotify && (
        <div className="mt-7">
          <Track sp={p.spotify} />
        </div>
      )}
    </section>
  );
}

export default function Intro() {
  return (
    <header className="space-y-16 sm:space-y-20">
      <div>
        <Pfp />
        <h1 className="mt-7 text-pretty text-[22px] leading-[1.5] tracking-[-0.01em] sm:text-2xl sm:leading-[1.45]">
          i'm <span className="font-medium text-fg">x8r</span>, a 14 year old <span className="font-medium text-fg">fullstack dev</span> and{" "}
          <span className="font-medium text-fg">web porter</span>. founder and <span className="whitespace-nowrap">ex-owner</span> of <Mention name="cherri" href="https://cherrion.top/" />, owner of{" "}
          <Mention name="prismarine" href="https://breezeunb.locker/" />.
        </h1>
        <p className="mt-4 text-pretty">
          i use {STACK.join(", ")}. learning {LEARNING.join(" and ")}.
        </p>
        <nav className="mt-6 flex flex-wrap gap-x-5 gap-y-2" aria-label="contact">
          {SOCIALS.map((so) => (
            <a key={so.key} href={so.href} target={so.key === "email" ? undefined : "_blank"} rel="noreferrer" className="link">
              {so.label}
            </a>
          ))}
        </nav>
      </div>
      <Now />
    </header>
  );
}
