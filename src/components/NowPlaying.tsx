import { lazy, Suspense } from "react";
import { ago, clock, useGameLog, useNow } from "../lib/hooks";
import type { Game, Spotify } from "../lib/lanyard";
import { SpotifyIcon } from "./Icons";

// its own chunk: the component is much bigger than the rest of the page
const Lyrics = lazy(() => import("./Lyrics"));

export function Track({ sp }: { sp: Spotify }) {
  const now = useNow(250);
  const done = Math.min(1, Math.max(0, (now - sp.start) / Math.max(1, sp.end - sp.start)));
  return (
    <div>
      <a href={`https://open.spotify.com/track/${sp.trackId}`} target="_blank" rel="noreferrer" className="group flex items-center gap-3.5">
        <img src={sp.art} alt="" className="size-12 rounded-md object-cover" />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium text-fg group-hover:underline">{sp.song}</span>
          <span className="block truncate">{sp.artist.replaceAll(";", ",")}</span>
        </span>
        <SpotifyIcon className="size-5 shrink-0 text-[#1ed760]" />
      </a>
      <div className="mt-3 flex items-center gap-3 text-sm tabular-nums">
        {clock(Math.min(now, sp.end) - sp.start)}
        <span className="h-0.5 flex-1 overflow-hidden rounded-full bg-fg/15">
          <span className="block h-full origin-left bg-fg" style={{ transform: `scaleX(${done})` }} />
        </span>
        {clock(sp.end - sp.start)}
      </div>
      <Suspense fallback={<div className="lyrics" />}>
        <Lyrics key={sp.trackId} sp={sp} />
      </Suspense>
    </div>
  );
}

export function Playing({ g }: { g: Game }) {
  const now = useNow(1000);
  return (
    <>
      <span className="text-fg">{g.name}</span>
      {g.start && <span className="tabular-nums"> for {clock(now - g.start)}</span>}
    </>
  );
}

// nothing live: the last recorded session, so there's always something
export function LastPlayed() {
  const last = useGameLog()?.recent[0];
  const now = useNow(60_000);
  if (!last) return "…";
  return (
    <>
      <span className="text-fg">{last.name}</span>, {ago(now - last.end)}
    </>
  );
}
