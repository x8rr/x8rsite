import { BUTTONS, type ButtonItem } from "../data";
import LiveButton from "../components/LiveButton";
import { Section } from "./Index";

function Badge({ b }: { b: ButtonItem }) {
  const img = b.live ? (
    <LiveButton className="block transition duration-300 ease-bounce group-hover:-translate-y-1 group-hover:scale-110" />
  ) : (
    <img
      src={b.src}
      alt={b.alt}
      title={b.alt}
      loading="lazy"
      className="pixelated block h-[31px] w-[88px] transition duration-300 ease-bounce group-hover:-translate-y-1 group-hover:scale-110"
    />
  );
  return b.href ? (
    <a href={b.href} target="_blank" rel="noreferrer" className="group shrink-0">
      {img}
    </a>
  ) : (
    <span className="group shrink-0" title={b.live ? "grab it: x8r.dev/img/button.gif" : b.alt}>
      {img}
    </span>
  );
}

export default function Buttons() {
  return (
    <Section n="05" title="88x31" count={<a href="/img/button.gif" className="hover:text-page-fg">get mine ↗</a>}>
      <div className="flex flex-wrap gap-2">
        {BUTTONS.map((b) => (
          <Badge key={b.src} b={b} />
        ))}
      </div>
    </Section>
  );
}
