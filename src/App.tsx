import { useEffect } from "react";
import { MotionConfig } from "motion/react";
import { DISCORD_ID } from "./data";
import { useDiscordProfile } from "./lib/hooks";
import Buttons from "./sections/Buttons";
import Intro from "./sections/Intro";
import { Code, Games, Ports, Projects } from "./sections/Work";

export default function App() {
  const theme = useDiscordProfile(DISCORD_ID)?.theme;

  // the greys are tinted by the discord theme (or the pfp's colours)
  useEffect(() => {
    if (!theme) return;
    document.documentElement.style.setProperty("--theme-a", theme[0]);
    document.documentElement.style.setProperty("--theme-b", theme[1]);
  }, [theme]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto max-w-[688px] space-y-16 px-6 pb-16 pt-16 sm:space-y-20 sm:pt-28">
        <Intro />
        <main className="space-y-16 sm:space-y-20">
          <Projects />
          <Code />
          <Ports />
          <Games />
        </main>
        <Buttons />
      </div>
    </MotionConfig>
  );
}
