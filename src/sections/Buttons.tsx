import Digits from "../components/Digits";
import LiveButton from "../components/LiveButton";
import { BUTTONS } from "../data";
import { useViewCount } from "../lib/hooks";

const lift = "block transition-transform duration-200 ease-out hover:-translate-y-0.5";

export default function Buttons() {
  const views = useViewCount();
  return (
    <footer>
      <ul className="flex flex-wrap gap-1.5">
        <li>
          <a href="/img/button.gif" target="_blank" rel="noreferrer" title="grab my button" className={lift}>
            <LiveButton />
          </a>
        </li>
        {BUTTONS.map((b) => {
          const img = <img src={b.src} alt={b.alt} loading="lazy" className="block h-[31px] w-[88px] [image-rendering:pixelated]" />;
          return (
            <li key={b.src} title={b.alt}>
              {b.href ? (
                <a href={b.href} target="_blank" rel="noreferrer" className={lift}>
                  {img}
                </a>
              ) : (
                img
              )}
            </li>
          );
        })}
      </ul>
      <p className="mt-10 flex items-center gap-1.5">{views === null ? "…" : <Digits value={views} className="text-fg" />} views</p>
    </footer>
  );
}
