import { useEffect, useRef } from "react";
import type { AmLyrics } from "@uimaxbai/am-lyrics";
import "@uimaxbai/am-lyrics/am-lyrics.js";
import type { Spotify } from "../lib/lanyard";

// attribute names, as the element declares them
declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "am-lyrics": React.DetailedHTMLProps<React.HTMLAttributes<AmLyrics>, AmLyrics> & {
        "spotify-id": string;
        "song-title": string;
        "song-artist": string;
        "song-album": string;
        "song-duration": number;
        query: string;
        "font-family": string;
        "highlight-color": string;
        "ignore-taps": boolean;
      };
    }
  }
}

// apple music style lyrics for the live track. the position is pushed straight
// onto the element every frame (the clock is lanyard's start time), so playback
// never re-renders react
export default function Lyrics({ sp }: { sp: Spotify }) {
  const ref = useRef<AmLyrics>(null);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      if (ref.current) ref.current.currentTime = Math.min(sp.end, Date.now()) - sp.start;
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [sp.start, sp.end]);

  const artist = sp.artist.split(";")[0].trim();
  return (
    <am-lyrics
      ref={ref}
      className="lyrics"
      spotify-id={sp.trackId}
      song-title={sp.song}
      song-artist={artist}
      song-album={sp.album}
      song-duration={sp.end - sp.start}
      query={`${sp.song} ${artist}`}
      font-family="'Geist Variable', sans-serif"
      highlight-color="#fff"
      // there's nothing to seek: it's someone else's spotify
      ignore-taps
    />
  );
}
