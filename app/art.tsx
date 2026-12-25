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
export function Bouquet({
  b,
  step,
  slot,
  select,
}: {
  b: Bunch;
  step: number;
  slot: number;
  select: (i: number) => void;
}) {
  const count = b.flowers.length;
  const rows =
    count === 12
      ? [3, 4, 3, 2]
      : count === 7
        ? [2, 3, 2]
        : count === 5
          ? [2, 3]
          : [2, 1];
  const w = [42, 36, 32, 26][b.size];
  return (
    <div className="arrange">
      {step < 3 ? (
        <svg viewBox="0 0 100 100" className="stems">
          {b.flowers.map((_, i) => (
            <path
              key={i}
              d={
                "M" +
                (22 + (56 * i) / (count - 1)) +
                " 32 Q50 60 " +
                (45 + (10 * i) / count) +
                " 89"
              }
              stroke="#638246"
              strokeWidth="1.6"
              fill="none"
            />
          ))}
        </svg>
      ) : (
        <motion.div
          key={"paper" + b.paper}
          initial={{ scaleX: 0.35, clipPath: "inset(0 40% 0 40%)" }}
          animate={{ scaleX: 1, clipPath: "inset(0 0% 0 0%)" }}
          transition={{ duration: 0.6 }}
          className="part paper"
          style={{
            filter: ["", "saturate(.32) brightness(1.1)", "hue-rotate(-75deg)"][
              b.paper
            ],
          }}
        />
      )}
      {b.flowers.map((f, i) => {
        let row = 0,
          col = i;
        while (col >= rows[row]) col -= rows[row++];
        let x = 50 + (col - (rows[row] - 1) / 2) * w * 0.73,
          y = 33 + (row - (rows.length - 1) / 2) * w * 0.54 + (col % 2) * 2;
        return (
          <button
            type="button"
            key={i}
            className={"stem " + (step === 1 && i === slot ? "chosen" : "")}
            aria-label={"Flower " + (i + 1)}
            onClick={() => select(i)}
            style={{
              left: x + "%",
              top: y + "%",
              width: w + "%",
              rotate: (i % 2 ? 15 : -10) + "deg",
            }}
          >
            <motion.span
              key={f}
              initial={{ scale: 0.25, y: -40 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ delay: 0.025 * i }}
              className={"part " + (f >= 4 ? "rose" : "")}
              style={{ filter: filters[f % 4] }}
            />
          </button>
        );
      })}
      <div className="treats">
        {b.extras.flatMap((q, i) =>
          Array.from({ length: q }, (_, k) => (
            <i key={i + "-" + k} className={"gift g" + i}></i>
          )),
        )}
      </div>
      {step >= 4 && (
        <motion.div
          key={"bow" + b.bow}
          initial={{ scaleX: 0, rotate: -15, scaleY: 0.4 }}
          animate={{
            scaleX: [0, 1.12, 0.96, 1],
            rotate: 0,
            scaleY: [0.4, 0.52, 1, 1],
          }}
          transition={{ duration: 0.65 }}
          className="part knot"
          style={{
            filter: [
              "",
              "brightness(1.8) saturate(.55)",
              "grayscale(1) brightness(3) sepia(.35)",
            ][b.bow],
          }}
        />
      )}
    </div>
  );
}
