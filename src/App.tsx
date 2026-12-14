import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Splash from "./components/Splash";
import { DISCORD_ID } from "./data";
import { isLight, useDiscordProfile } from "./lib/hooks";
import Identity from "./sections/Identity";
import { Code, Games, Ports, Projects } from "./sections/Index";
import Buttons from "./sections/Buttons";

const seen = () => {
  try {
    return sessionStorage.getItem("x8r:entered") === "1";
  } catch {
    return false;
  }
};

export default function App() {
  const [entered, setEntered] = useState(seen);
  const theme = useDiscordProfile(DISCORD_ID)?.theme;

  // apply the live discord theme, and remember it so the next load paints it
  // straight away (see the inline script in index.html)
  useEffect(() => {
    if (!theme) return;
    const root = document.documentElement;
    const scheme = isLight(theme[0]) ? "light" : "dark";
    root.style.setProperty("--theme-a", theme[0]);
    root.style.setProperty("--theme-b", theme[1]);
    root.dataset.scheme = scheme;
    try {
      localStorage.setItem("x8r:theme", JSON.stringify({ a: theme[0], b: theme[1], scheme }));
    } catch {}
  }, [theme]);

  const enter = () => {
    try {
      sessionStorage.setItem("x8r:entered", "1");
    } catch {}
    setEntered(true);
  };

  const rise = (i: number) => ({
    initial: { opacity: 0, y: 20, filter: "blur(6px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    transition: { duration: 0.9, delay: 0.1 + i * 0.07, ease: [0.16, 1, 0.3, 1] as const },
  });

  return (
    <>
      <AnimatePresence>{!entered && <Splash onEnter={enter} />}</AnimatePresence>

      {entered && (
        <main className="mx-auto grid max-w-[1120px] grid-cols-1 gap-x-20 gap-y-14 px-6 py-12 sm:py-20 lg:grid-cols-[320px_1fr]">
          <motion.aside {...rise(0)} className="lg:sticky lg:top-12 lg:self-start">
            <Identity />
          </motion.aside>

          <div className="min-w-0 space-y-14">
            {[Projects, Code, Ports, Games, Buttons].map((S, i) => (
              <motion.div key={i} {...rise(i + 1)}>
                <S />
              </motion.div>
            ))}
            <motion.footer {...rise(7)} className="flex justify-between border-t border-page-fg/10 pt-4 font-mono text-[11px] text-page-fg/30">
              <span>x8r.dev</span>
              <a href="https://github.com/x8rr/x8rr" target="_blank" rel="noreferrer" className="hover:text-page-fg">
                lists synced from my github readme ↗
              </a>
            </motion.footer>
          </div>
        </main>
      )}
    </>
  );
}
