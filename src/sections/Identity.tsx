import { ArrowUpRight, Monitor, Globe, Smartphone } from "lucide-react";
import AsciiPfp from "../components/AsciiPfp";
import Digits from "../components/Digits";
import { SpotifyIcon } from "../components/Icons";
import { STATUS } from "../components/status";
import { avatar, DISCORD_ID, SOCIALS, STACK } from "../data";
import { clock, useDiscordProfile, useLyrics, useNow, useViewCount } from "../lib/hooks";
import { useLanyard, type Spotify } from "../lib/lanyard";
import { useGithub } from "../lib/github";

const PLATFORM = { desktop: Monitor, web: Globe, mobile: Smartphone } as const;

// one line of lyrics at a time, karaoke-filled as it's sung
function LyricLine({ sp, now }: { sp: Spotify; now: number }) {
  const lines = useLyrics(sp);
  if (!lines.length) return null;
  const pos = (now - sp.start) / 1000 + 0.25;
  let idx = -1;
  for (let k = 0; k < lines.length && lines[k].t <= pos; k++) idx = k;
  const line = lines[idx];
  if (!line) return <p className="mt-3 h-6 font-mono text-sm text-page-fg/30">♪ …</p>;
  const gap = (lines[idx + 1]?.t ?? line.t + 4) - line.t;
  const len = Math.min(gap, Math.max(0.8, line.text.length * 0.075 + 0.35));
  return (
    <p
      key={idx}
      className="lyric mt-3 truncate text-[15px] font-semibold leading-6"
      data-state="sing"
      style={{ ["--len" as string]: `${len}s`, ["--at" as string]: `${-(pos - line.t)}s` }}
    >
      {line.text}
    </p>
  );
}

function NowPlaying() {
  const p = useLanyard();
  const now = useNow(250);
  const sp = p.spotify;
  const g = p.games[0];
  if (!sp && !g) return null;

  return (
    <div className="space-y-4 border-t border-page-fg/10 pt-5">
      {sp && (
        <div>
          <a href={`https://open.spotify.com/track/${sp.trackId}`} target="_blank" rel="noreferrer" className="group flex items-center gap-3">
            <img src={sp.art} alt="" className="size-11 rounded-md object-cover shadow-lg shadow-black/30 transition duration-300 ease-bounce group-hover:scale-105" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold group-hover:underline">{sp.song}</span>
              <span className="block truncate text-[13px] text-page-fg/50">{sp.artist.replaceAll(";", ",")}</span>
            </span>
            <SpotifyIcon className="size-4 shrink-0 text-page-fg/30 transition group-hover:text-[#1ed760]" />
          </a>
          <LyricLine key={sp.trackId} sp={sp} now={now} />
          <div className="mt-2 flex items-center gap-2 font-mono text-[10px] tabular-nums text-page-fg/40">
            {clock(Math.max(0, now - sp.start))}
            <span className="h-px flex-1 bg-page-fg/10">
              <span className="block h-px bg-bar" style={{ width: `${Math.min(100, ((now - sp.start) / Math.max(1, sp.end - sp.start)) * 100)}%` }} />
            </span>
            {clock(sp.end - sp.start)}
          </div>
        </div>
      )}
      {g && (
        <div className="flex items-center gap-3">
          {g.icon ? <img src={g.icon} alt="" className="size-11 rounded-md object-cover" /> : <span className="grid size-11 place-items-center rounded-md bg-page-fg/10 font-bold">{g.name[0]}</span>}
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">{g.name}</span>
            <span className="block truncate text-[13px] text-page-fg/50">{[g.details, g.state].filter(Boolean).join(" · ") || "playing"}</span>
          </span>
          {g.start && <span className="font-mono text-xs tabular-nums text-[#3ddc84]">{clock(now - g.start)}</span>}
        </div>
      )}
    </div>
  );
}

// the real pfp, with an ascii "lens" under the cursor: inside it the photo
// gives way to the live ascii render, scrambling where you point
function Pfp() {
  const { decoration } = useLanyard();
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <div onPointerMove={move} onPointerEnter={move} className="pfp-lens relative aspect-square w-[min(250px,64vw)] select-none">
      <img src={avatar(480)} alt="x8r's avatar" className="pfp-photo absolute inset-0 size-full rounded-full object-cover" />
      <div className="pfp-ascii absolute inset-0 rounded-full bg-[var(--page)]">
        <AsciiPfp src={avatar(480)} cols={64} interactive className="size-full" />
      </div>
      {/* discord avatar decoration, 1.2x the pfp like discord draws it */}
      {decoration && (
        <img src={decoration} alt="" className="pointer-events-none absolute left-1/2 top-1/2 size-[120%] max-w-none -translate-x-1/2 -translate-y-1/2" />
      )}
    </div>
  );
}

export default function Identity() {
  const p = useLanyard();
  const dc = useDiscordProfile(DISCORD_ID);
  const { readme } = useGithub();
  const views = useViewCount();
  const s = STATUS[p.status];
  const badges = dc?.badges.length ? dc.badges : p.badges;

  return (
    <div className="flex flex-col gap-5">
      <Pfp />

      <div>
        <h1 className="font-pixel text-[64px] leading-[0.8] tracking-tight">x8r</h1>
        <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-page-fg/45">
          <span>@{p.username || "hvtrs"}</span>
          {dc?.pronouns && (
            <>
              <span className="text-page-fg/20">/</span>
              <span>{dc.pronouns}</span>
            </>
          )}
          {p.tag && (
            <span className="flex items-center gap-1 rounded bg-page-fg/[0.07] px-1.5 py-0.5 text-page-fg/70">
              <img src={p.tag.badge} alt="" className="size-3" />
              {p.tag.text}
            </span>
          )}
          {badges.map((b) => (
            <img key={b.label} src={b.icon} alt={b.label} title={b.label} className="size-4 transition duration-300 ease-bounce hover:scale-125" />
          ))}
        </p>
      </div>

      <div className="space-y-3 text-[15px] leading-relaxed text-page-fg/70">
        {readme.tagline && <p className="text-page-fg">{readme.tagline}</p>}
        <p>
          hi! i'm x8r (also known as hvtrs), a 14 year old fullstack developer. ex-owner (now co-owner) of{" "}
          <a href="https://cherrion.top/" target="_blank" rel="noreferrer" className="text-page-fg underline decoration-page-fg/25 underline-offset-4 hover:decoration-page-fg">
            cherri
          </a>
          , the owner of{" "}
          <a href="https://breezeunb.locker/" target="_blank" rel="noreferrer" className="text-page-fg underline decoration-page-fg/25 underline-offset-4 hover:decoration-page-fg">
            breeze
          </a>
          , and i help with a bunch of other projects too.
        </p>
      </div>

      <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-page-fg/50">
        <span className="relative flex size-2">
          {p.status !== "offline" && <span className="absolute inset-0 animate-ping rounded-full opacity-50" style={{ background: s.color }} />}
          <span className="relative size-2 rounded-full" style={{ background: s.color }} />
        </span>
        {s.label}
        {p.platforms.map((pl) => {
          const Icon = PLATFORM[pl as keyof typeof PLATFORM];
          return Icon ? <Icon key={pl} className="size-3.5" aria-label={`on ${pl}`} /> : null;
        })}
        {p.custom && (
          <span className="basis-full truncate pt-1 font-sans text-[13px] text-page-fg/60">
            {p.custom.emoji} “{p.custom.text}”
          </span>
        )}
      </p>

      <NowPlaying />

      <div className="flex flex-wrap gap-1.5 border-t border-page-fg/10 pt-5">
        {STACK.map((k) => (
          <span key={k.name} title={k.name} className={`stack grid size-8 place-items-center rounded-md ${k.learning ? "opacity-80 outline-1 -outline-offset-1 outline-dashed outline-page-fg/30" : ""}`}>
            <img src={k.icon} alt={k.name} className={`size-[18px] ${k.name === "fastify" ? "invert-on-dark" : ""}`} />
          </span>
        ))}
      </div>

      <div className="flex items-center justify-between gap-4 font-mono text-[13px]">
        <div className="flex gap-4">
          {SOCIALS.map((so) => (
            <a key={so.key} href={so.href} target={so.key === "email" ? undefined : "_blank"} rel="noreferrer" className="group flex items-center gap-0.5 text-page-fg/60 transition hover:text-page-fg">
              {so.label}
              <ArrowUpRight className="size-3 transition duration-300 ease-bounce group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          ))}
        </div>
        <span className="whitespace-nowrap text-page-fg/40" title="views">
          {views === null ? "-----" : <Digits value={views} className="text-page-fg/80" />} views
        </span>
      </div>
    </div>
  );
}
