import { motion } from "motion/react";
import { Bunch } from "./shop";
export function Logo({ seal = false }: { seal?: boolean }) {
  return (
    <svg
      preserveAspectRatio="none"
      aria-label="Little Twirls"
      role="img"
      className={seal ? "seal" : "logo"}
      viewBox={seal ? "1120 4 308 306" : "82 55 1027 204"}
    >
      <defs>
        <filter id={seal ? "seal" : "ink"} colorInterpolationFilters="sRGB">
          <feColorMatrix values="0 0 0 0 .65 0 0 0 0 0 0 0 0 0 .08 0 -1.4 0 0 1.15" />
        </filter>
      </defs>
      <image
        width="1536"
        height="1024"
        href="/brand.webp"
        filter={seal ? "url(#seal)" : "url(#ink)"}
      />
    </svg>
  );
}
export function Photo({ n, url }: { n: number; url?: string }) {
  const box =
    n === 4
      ? "0 460 1024 478"
      : n === 5
        ? "18 1056 560 386"
        : 44 + 239 * n + " 115 221 284";
  return url ? (
    <img className="custom" alt="" src={url} />
  ) : (
    <svg aria-hidden viewBox={box} width="100%">
      <image href="/story.webp" width="1024" height="1536" />
    </svg>
  );
}
const filters = [
  "",
  "hue-rotate(-66deg) saturate(.68)",
  "hue-rotate(32deg)",
  "brightness(.65) saturate(2)",
];
