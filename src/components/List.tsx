import { createContext, use, useState, type FocusEvent, type PointerEvent, type ReactNode } from "react";

type Box = { x: number; y: number; w: number; h: number };
const HoverContext = createContext<(row: HTMLElement | null) => void>(() => {});

// rows sharing one highlight, which slides to whichever is hovered or focused
export function List({ className = "", children }: { className?: string; children: ReactNode }) {
  const [box, setBox] = useState<Box>({ x: 0, y: 0, w: 0, h: 0 });
  const [on, setOn] = useState(false);
  // it slides between rows, but fades in where the pointer enters the list
  const [slide, setSlide] = useState(false);

  const show = (row: HTMLElement | null) => {
    setOn(!!row);
    setSlide(on);
    if (row) setBox({ x: row.offsetLeft, y: row.offsetTop, w: row.offsetWidth, h: row.offsetHeight });
  };

  return (
    <HoverContext value={show}>
      <div className="relative -mx-3" onPointerLeave={() => show(null)}>
        {/* clipped: after a resize the box is stale until the next hover */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <span
            className={`absolute left-0 top-0 rounded-lg bg-fg/[0.07] duration-200 ease-out ${slide ? "transition-[translate,width,height,opacity]" : "transition-opacity"}`}
            style={{ width: box.w, height: box.h, translate: `${box.x}px ${box.y}px`, opacity: on ? 1 : 0 }}
          />
        </span>
        <ul className={className}>{children}</ul>
      </div>
    </HoverContext>
  );
}

export function Row({ href, children }: { href?: string; children: ReactNode }) {
  const show = use(HoverContext);
  const cls = "relative flex min-w-0 items-center gap-2.5 rounded-lg px-3 py-2";
  const at = (e: PointerEvent<HTMLElement> | FocusEvent<HTMLElement>) => show(e.currentTarget.parentElement);
  return (
    <li className="min-w-0">
      {href ? (
        <a href={href} target="_blank" rel="noreferrer" onPointerEnter={at} onFocus={at} onBlur={() => show(null)} className={cls}>
          {children}
        </a>
      ) : (
        <div className={cls}>{children}</div>
      )}
    </li>
  );
}
