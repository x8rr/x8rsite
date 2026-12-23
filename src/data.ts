export const DISCORD_ID = "979137914464247838";
export const GITHUB = "x8rr";
export const COUNTER = "https://counter.x8r.dev";

// always the current github pfp (by account id, so it's CORS-readable and
// survives renames). github caches it for 5 minutes
export const GITHUB_ID = 159058655;
export const avatar = (size = 256) => `https://avatars.githubusercontent.com/u/${GITHUB_ID}?s=${size}`;

// "playing" presences that aren't games. keep in sync with workers/counter
export const IGNORED_GAMES = new Set(["cherrion.top"]);

export const STACK = ["html", "css", "javascript", "typescript", "react", "node", "bun", "fastify"];
export const LEARNING = ["python", "c++"];

// the lists themselves live in the github readme (see lib/github.ts). these
// just dress them up: logos and cover art, matched by name
export const LOGOS: Record<string, string> = {
  cherri: "/img/logos/cherri.png",
  quasar: "/img/logos/quasar.png",
  toustream: "/img/logos/toustream.png",
  "nocturne.lol": "/img/logos/nocturne.svg",
  prismarine: "/img/logos/prismarine.png",
  vortex: "/img/vtx.png",
  nautilusos: "/img/logos/nautilus.png",
  gust: "/img/logos/nautilus.png",
  fern: "/img/logos/fern.svg",
  lucide: "/img/logos/lucide.png",
  "wasm.rip": "/img/logos/wasm.png",
  gmshelf: "/img/logos/gmshelf.png",
  "stratus-api": "/img/stratus.svg",
  "nimbus-api": "/img/stratus.svg",
  sapphire: "/img/sapphire.png",
};

// webport cover art, matched by a word in the name
export const PORT_ART: [RegExp, string][] = [
  [/crashout/i, "/img/logos/crashout-crew.jpg"],
  [/dungeons/i, "/img/logos/minecraft-dungeons.jpg"],
];

// "prismarine (formerly breeze)" -> ["prismarine", "formerly breeze"]
export const splitName = (name: string): [string, string?] => {
  const m = name.match(/^(.*?)\s*\((.+)\)$/);
  return m ? [m[1], m[2]] : [name];
};

export const logoFor = (name: string) => LOGOS[splitName(name)[0].toLowerCase()];

export type Social = { key: "discord" | "github" | "email"; label: string; href: string };

export const SOCIALS: Social[] = [
  { key: "discord", label: "discord", href: `https://discord.com/users/${DISCORD_ID}` },
  { key: "github", label: "github", href: `https://github.com/${GITHUB}` },
  { key: "email", label: "email", href: "mailto:me@x8r.dev" },
];

export type ButtonItem = { src: string; alt: string; href?: string };

// 88x31s of sites/tools i like
export const BUTTONS: ButtonItem[] = [
  { src: "/img/buttons/geeked.png", alt: "geeked.wtf", href: "https://geeked.wtf/" },
  { src: "/img/buttons/github.png", alt: "GitHub", href: "https://github.com/" },
  { src: "/img/buttons/discord.png", alt: "Discord", href: "https://discord.com/" },
  { src: "/img/buttons/spotify.png", alt: "Spotify", href: "https://spotify.com/" },
  { src: "/img/buttons/steam.png", alt: "Steam", href: "https://store.steampowered.com/" },
  { src: "/img/buttons/vscode.png", alt: "VS Code", href: "https://code.visualstudio.com/" },
  { src: "/img/buttons/ublock.png", alt: "uBlock Origin", href: "https://ublockorigin.com/" },
  { src: "/img/buttons/endeavour.png", alt: "EndeavourOS", href: "https://endeavouros.com/" },
  { src: "/img/buttons/minecraft.png", alt: "Minecraft", href: "https://minecraft.net/" },
  { src: "/img/buttons/gd.png", alt: "Geometry Dash", href: "https://store.steampowered.com/app/322170/Geometry_Dash/" },
  { src: "/img/buttons/hollowknight.png", alt: "Hollow Knight", href: "https://store.steampowered.com/app/367520/Hollow_Knight/" },
  { src: "/img/buttons/slqnt.png", alt: "slqnt", href: "https://slqnt.dev" },
  { src: "/img/buttons/rogo.png", alt: "rogo.best", href: "https://rogo.best/" },
  { src: "/img/buttons/spark.png", alt: "spark", href: "https://github.com/problematicdesire" },
  { src: "/img/buttons/proudparrot.png", alt: "proudparrot2", href: "https://github.com/proudparrot2" },
  { src: "/img/buttons/technonyte.png", alt: "technonyte" },
  { src: "/img/buttons/starlight.jpg", alt: "starlight" },
  { src: "/img/buttons/react.png", alt: "React", href: "https://react.dev" },
  { src: "/img/buttons/helium.png", alt: "Helium", href: "https://helium.computer/" },
  { src: "/img/buttons/linux.png", alt: "GNU/Linux", href: "https://www.linux.org/" },
];
