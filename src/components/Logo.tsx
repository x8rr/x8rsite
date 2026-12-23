import { useState } from "react";
import { logoFor, splitName } from "../data";

// a known logo, else the site's favicon, else the first letter
export default function Logo({ name, href, src: given, className = "size-5" }: { name: string; href?: string; src?: string | null; className?: string }) {
  const [broken, setBroken] = useState<string>();
  let src = given ?? logoFor(name);
  if (!src && href && !/github\.com|jsdelivr/.test(href)) {
    try {
      src = `https://www.google.com/s2/favicons?domain=${new URL(href).hostname}&sz=64`;
    } catch {}
  }
  if (!src || broken === src)
    return (
      <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-[5px] bg-fg/10 text-xs font-medium text-fg ${className}`}>
        {splitName(name)[0][0]}
      </span>
    );
  return (
    <img
      src={src}
      alt=""
      // google answers unknown sites with a generic 16px globe, not a 404
      onLoad={(e) => src.includes("google.com/s2") && e.currentTarget.naturalWidth <= 16 && setBroken(src)}
      onError={() => setBroken(src)}
      className={`shrink-0 rounded-[5px] object-cover ${className}`}
    />
  );
}
