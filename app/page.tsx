"use client";
import { useState, useEffect, useRef } from "react";
import { MotionConfig } from "motion/react";
import gsap from "gsap";
import {
  ShoppingBag,
  Heart,
  UserRound,
  X,
  ArrowUpRight,
  ArrowRight,
  ChevronLeft,
  Minus,
  Plus,
  Menu,
} from "lucide-react";
import { Logo, Photo, Bouquet } from "./art";
import {
  initial,
  useShop,
  patch,
  available,
  price,
  total,
  points,
  problem,
  describe,
  fresh,
  sizes,
  counts,
  colors,
  papers,
  bows,
  money,
  Bunch,
} from "./shop";
import { Checkout, Admin, History } from "./panels";
const key = "twirls-demo-v1";
const steps = [
  "Choose a size",
  "Pick your blooms",
  "Add little gifts",
  "Wrap it up",
  "Tie the bow",
];
export default function Home() {
  const data = useShop(),
    { cart, orders, saved, account } = data;
  const [time, tick] = useState(0),
    now = time + data.offset;
  const c = available(data.catalog, orders, now);
  const [panel, go] = useState(""),
    [b, set] = useState(fresh),
    [step, next] = useState(0),
    [slot, pick] = useState(0),
    [edit, index] = useState(-1),
    [copied, copy] = useState(false),
    [login, sign] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    try {
      const old = sessionStorage.getItem(key);
      if (old) patch(JSON.parse(old));
    } catch {}
    const unsub = useShop.subscribe((d) => {
      try {
        sessionStorage.setItem(key, JSON.stringify(d));
      } catch {}
    });
    tick(Date.now());
    const interval = setInterval(() => {
      if (dialog.current?.open) tick(Date.now());
    }, 1000);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        ".hero .logo",
        { opacity: 0, y: -25 },
        { opacity: 1, y: 0, duration: 0.65 },
      );
      gsap.fromTo(
        ".badge",
        { scale: 0 },
        { scale: 1, ease: "back.out", duration: 0.6, delay: 0.25 },
      );
    });
    return () => {
      clearInterval(interval);
      unsub();
      mm.revert();
    };
  }, []);
  useEffect(() => {
    tick(Date.now());
    const d = dialog.current!;
    if (panel) {
      d.showModal();
      d.scrollTop = 0;
    } else d.close();
    copy(false);
    sign(false);
  }, [panel]);
  function change(v: Partial<Bunch>) {
    set({ ...b, ...v });
  }
  function open(item: Bunch, screen = "Build", i = -1) {
    set(item);
    index(i);
    next(0);
    pick(0);
    go(screen);
  }
  function wish(i: number) {
    patch({
      saved: saved.includes(i) ? saved.filter((x) => x !== i) : [...saved, i],
    });
  }
  function add() {
    patch({ cart: [...cart.filter((_, i) => i !== edit), b] });
    index(-1);
    go("Bag");
  }
  const p = c.products[b.id],
    cost = price(b, c),
    limit = c.limits[b.size],
    used = points(b, c);
  const issue = problem([...cart.filter((_, i) => i !== edit), b], c);
  const link = <ArrowUpRight size={19} />;
  function shop() {
    go("");
    document.querySelector("#shop")?.scrollIntoView();
  }
  const actions = (
    <>
      <button aria-label="Wishlist" onClick={() => go("Wishlist")}>
        <Heart size={21} />
        {saved.length || ""}
      </button>
      <button aria-label="Account" onClick={() => go("Account")}>
        <UserRound size={21} />
      </button>
      <button aria-label="Bag" onClick={() => go("Bag")}>
        <ShoppingBag size={21} />
        {cart.length || ""}
      </button>
    </>
  );
  function card(i: number) {
    const item = c.products[i];
    return (
      <article key={i}>
        <button className="tile" onClick={() => open(fresh(i), "Details")}>
          <Photo n={i} url={item.photo} />
          <strong>{item.name}</strong>
          <small>{item.stock > 0 ? money(item.price) : "Sold out"}</small>
        </button>
        <button
          aria-label={"Save " + item.name}
          aria-pressed={saved.includes(i)}
          className="like"
          onClick={() => wish(i)}
        >
          <Heart size={18} fill={saved.includes(i) ? "currentColor" : "none"} />
        </button>
      </article>
    );
  }
  function setStep(i: number) {
    next(i);
    pick(0);
    if (dialog.current) dialog.current.scrollTop = 0;
  }
  const build = () => open(fresh());
  const enquiry = (
    <button
      className="under"
      onClick={() => {
        index(-1);
        go("Enquire");
      }}
    >
      Ask about this bouquet {link}
    </button>
  );
  return (
    <MotionConfig reducedMotion="user">
      <header className="hero">
        <nav>
          <div>
            <button onClick={shop}>Shop</button>
            <button className="desktop" onClick={build}>
              Build your own
            </button>
          </div>
          <svg className="bow" viewBox="0 0 70 43" aria-hidden>
            <path
              d="M18 40 35 17C-4 -16 -9 35 35 17C79 35 74 -16 35 17L52 40"
              fill="none"
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </svg>
          <div>
            <a className="desktop" href="#about">
              About
            </a>
            <button
              className="desktop"
              onClick={() => open(fresh(), "Enquire")}
            >
              Contact
            </button>
            {actions}
            <button
              className="mobile"
              aria-label="Menu"
              onClick={() => go("Menu")}
            >
              <Menu />
            </button>
          </div>
        </nav>
        <h1>
          <Logo />
        </h1>
        <div className="intro">
          <h2>
            A little <br />
            bunch <br />
            of love.
          </h2>
          <button className="primary" onClick={shop}>
            Shop bouquets {link}
          </button>
        </div>
        <div className="badge">
          <Heart size="32%" />
          made
          <br />
          by hand
        </div>
        <span className="doodle">♡</span>
      </header>
      <main>
        <section id="shop">
          <div className="row">
            <h2>Bouquets</h2>
            <button className="primary" onClick={build}>
              Build your own {link}
            </button>
          </div>
          <div className="grid4">
            {c.products.map((x, i) => x.active && card(i))}
          </div>
        </section>
        <div className="friends">
          <Photo n={4} />
        </div>
        <div className="bar row">
          <h2>Make it personal</h2>
          <button className="primary" onClick={build}>
            Custom bouquet {link}
          </button>
        </div>
        <section id="about">
          <Photo n={5} />
          <div>
            <h2>Made by hand</h2>
            <svg
              className="scribble"
              width="128"
              height="19"
              viewBox="0 0 128 19"
              aria-hidden
            >
              <path
                d="M2 15Q62 -1 92 4L55 16Q99 7 125 10"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
            <p>
              We twist pipe cleaners and fold ribbons into flowers you can keep.
            </p>
            <button className="under" onClick={() => go("Story")}>
              Our story {link}
            </button>
          </div>
        </section>
      </main>
      <footer>
        <Logo />
        <button onClick={shop}>Bouquets</button>
        <button onClick={() => open(fresh(), "Enquire")}>Instagram</button>
        <button onClick={() => open(fresh(), "Enquire")}>Contact</button>
        <button onClick={() => go("Owner")}>Owner demo</button>
      </footer>
      <div className="disclaimer">
        Little Twirls · Demo store · Sample prices & photography · No live
        transactions
      </div>
      <dialog
        ref={dialog}
        aria-label={panel || "Store"}
        onCancel={() => go("")}
        onClick={(e) => {
          if (e.target === dialog.current) go("");
        }}
        className={["Build", "Owner", "Checkout"].includes(panel) ? "wide" : ""}
      >
        <div className="inside">
          <div className="row top">
            <span className="brand">
              <Logo />
            </span>
            <small>DEMO</small>
            <button onClick={() => go("")} aria-label="Close">
              <X />
            </button>
          </div>
          {panel === "Menu" && (
            <div className="stack">
              <button onClick={build}>Build your own</button>
              <button onClick={() => go("Story")}>Our story</button>
              <button onClick={() => open(fresh(), "Enquire")}>Contact</button>
              {actions}
            </div>
          )}
          {panel === "Story" && (
            <div className="stack">
              <Photo n={5} />
              <h2>For the days worth keeping.</h2>
              <p>
                Each petal starts with a bend of chenille or a fold of satin. A
                pearl goes in the centre, then we gather the stems, fold the
                paper and finish with a bow.
              </p>
              <button className="primary" onClick={build}>
                Start your bouquet {link}
              </button>
            </div>
          )}
          {panel === "Details" && (
            <div className="stack">
              <div className="detail">
                <Photo n={b.id} url={p.photo} />
              </div>
              <h2>{p.name}</h2>
              <p>{describe(b, c)}</p>
              <strong>{money(cost)}</strong>
              <button className="primary" disabled={!!issue} onClick={add}>
                {issue || "Add to bag"}
              </button>
              <button className="outline" onClick={() => go("Build")}>
                Customise this bouquet
              </button>
              {enquiry}
            </div>
          )}
          {panel === "Build" && (
            <div className="split">
              <div className="stage">
                <Bouquet
                  b={b}
                  step={step}
                  slot={slot}
                  select={(i) => {
                    next(1);
                    pick(i);
                  }}
                />
              </div>
              <div className="stack builder">
                <small>
                  STEP {step + 1} / 5 · {sizes[b.size]} · {b.flowers.length}{" "}
                  flowers
                </small>
                <progress value={step + 1} max={5} />
                <h2>{steps[step]}</h2>
                {step === 0 &&
                  sizes.map((s, i) => (
                    <button
                      key={s}
                      className="row option"
                      aria-pressed={i === b.size}
                      onClick={() =>
                        change({
                          size: i,
                          flowers: Array.from(
                            { length: counts[i] },
                            (_, k) => b.flowers[k] ?? b.flowers[0],
                          ),
                        })
                      }
                    >
                      {s} · {counts[i]} flowers{" "}
                      <b>{money(p.price + c.fees[i])}</b>
                    </button>
                  ))}
                {step === 1 && (
                  <>
                    <p>Choose a stem to change its material or colour.</p>
                    <div className="choices">
                      {b.flowers.map((f, i) => (
                        <button
                          key={i}
                          className="option"
                          aria-pressed={slot === i}
                          onClick={() => pick(i + 0)}
                        >
                          {i + 1}
                        </button>
                      ))}
                    </div>
                    {["Pipe cleaner", "Ribbon rose"].map((m, j) => (
                      <div key={m}>
                        <b>{m}</b>
                        <div className="choices">
                          {colors.map((x, i) => (
                            <button
                              key={x}
                              className="option"
                              aria-pressed={b.flowers[slot] === j * 4 + i}
                              onClick={() =>
                                change({
                                  flowers: b.flowers.map((f, k) =>
                                    k === slot ? j * 4 + i : f,
                                  ),
                                })
                              }
                            >
                              {x}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                    <button
                      className="under"
                      onClick={() =>
                        change({
                          flowers: b.flowers.map(() => b.flowers[slot]),
                        })
                      }
                    >
                      Apply to all flowers
                    </button>
                  </>
                )}
                {step === 2 && (
                  <>
                    <b>
                      Gift space · {used} / {limit} points
                    </b>
                    {c.gifts.map((g, i) => {
                      const q = b.extras[i],
                        full = used + g.points > limit;
                      function bump(d: number) {
                        change({
                          extras: b.extras.map((a, k) => (k === i ? a + d : a)),
                        });
                      }
                      return (
                        <div className="row giftrow" key={i}>
                          <i className={"gift g" + i} />
                          <div>
                            {g.name}
                            <small>
                              {money(g.price)} · {g.points} pt{" "}
                              {q >= g.stock
                                ? "· No more stock"
                                : full
                                  ? "· Needs more space"
                                  : ""}
                            </small>
                          </div>
                          <button
                            disabled={!q}
                            aria-label={"Remove " + g.name}
                            onClick={() => bump(-1)}
                          >
                            <Minus />
                          </button>
                          {q}
                          <button
                            disabled={full || q >= g.stock}
                            aria-label={"Add " + g.name}
                            onClick={() => bump(1)}
                          >
                            <Plus />
                          </button>
                        </div>
                      );
                    })}
                    <button className="under" onClick={() => setStep(0)}>
                      Change size
                    </button>
                    {used >= limit && (
                      <small>
                        {c.limits.some((v, i) => i > b.size && v > used)
                          ? "For more space, try " +
                            sizes[
                              c.limits.findIndex(
                                (v, i) => i > b.size && v > used,
                              )
                            ] +
                            "."
                          : "Ask the maker about extra gifts."}
                      </small>
                    )}
                    {enquiry}
                  </>
                )}
                {step >= 3 &&
                  (step === 3 ? papers : bows).map((x, i) => (
                    <button
                      className="option"
                      key={x}
                      aria-pressed={(step === 3 ? b.paper : b.bow) === i}
                      onClick={() =>
                        change(step === 3 ? { paper: i } : { bow: i })
                      }
                    >
                      {x}
                    </button>
                  ))}
                <div className="row">
                  <span>Subtotal</span>
                  <b>{money(cost)}</b>
                </div>
                {issue && <small>{issue}</small>}
                <div className="row">
                  {step > 0 && (
                    <button
                      aria-label="Previous step"
                      onClick={() => setStep(step - 1)}
                    >
                      <ChevronLeft />
                    </button>
                  )}
                  <button
                    className="primary"
                    disabled={step === 4 && !!issue}
                    onClick={() => (step === 4 ? add() : setStep(step + 1))}
                  >
                    {step === 4
                      ? edit < 0
                        ? "Add to bag"
                        : "Update bag"
                      : "Next · " + steps[step + 1]}{" "}
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            </div>
          )}
          {panel === "Enquire" && (
            <div className="stack">
              <h2>Let’s plan a gift</h2>
              <p>{describe(b, c)}</p>
              <p>Demo only. No messages will be sent.</p>
              {["WhatsApp", "Instagram"].map((x) => (
                <button
                  className="outline"
                  key={x}
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(
                        "Hi Little Twirls! Could you make this bouquet? " +
                          describe(b, c),
                      );
                      copy(true);
                    } catch {
                      window.prompt("Copy your selection", describe(b, c));
                    }
                  }}
                >
                  Copy enquiry for {x}
                </button>
              ))}
              {copied && "Copied to clipboard."}
            </div>
          )}
          {panel === "Wishlist" && (
            <div className="stack">
              <h2>Favourites</h2>
              <div className="pairs">
                {saved.map((i) => c.products[i].active && card(i))}
              </div>
              {!saved.length && "Tap the heart on a bouquet to save it."}
              <button className="primary" onClick={shop}>
                Explore bouquets
              </button>
            </div>
          )}
          {panel === "Bag" && (
            <div className="stack">
              <h2>Your bag</h2>
              {cart.map((item, i) => (
                <div key={i} className="line">
                  <div>
                    <Bouquet
                      b={item}
                      slot={0}
                      step={4}
                      select={() => open(item, "Build", i)}
                    />
                  </div>
                  <div>
                    <b>
                      {c.products[item.id].name} · {money(price(item, c))}
                    </b>
                    <small>{describe(item, c)}</small>
                    <button
                      className="under"
                      onClick={() => open(item, "Build", i)}
                    >
                      Edit
                    </button>
                    　
                    <button
                      onClick={() =>
                        patch({ cart: cart.filter((_, k) => k !== i) })
                      }
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
              {cart.length ? (
                <>
                  <strong>Subtotal · {money(total(cart, c))}</strong>
                  <button
                    className="primary"
                    disabled={!!problem(cart, c)}
                    onClick={() => go("Checkout")}
                  >
                    {problem(cart, c) || "Checkout"}
                  </button>
                </>
              ) : (
                "Your bag is empty."
              )}
              <button onClick={shop}>Continue shopping</button>
            </div>
          )}
          {panel === "Account" && (
            <div className="stack">
              <h2>{account || "Welcome"}</h2>
              {account ? (
                <>
                  <label>
                    Saved delivery address
                    <input
                      value={data.address}
                      onChange={(e) => patch({ address: e.target.value })}
                    />
                  </label>
                  <button onClick={() => go("Wishlist")}>My wishlist</button>
                  <button onClick={() => patch({ account: "", address: "" })}>
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <p>Try a sample account. No credentials or real texts.</p>
                  <button
                    className="outline"
                    onClick={() => patch({ account: "Demo shopper" })}
                  >
                    Continue with Google · demo
                  </button>
                  <button className="outline" onClick={() => sign(true)}>
                    Mobile OTP · demo
                  </button>
                  {login && (
                    <input
                      placeholder="Enter demo code 123456"
                      onChange={(e) => {
                        if (e.target.value === "123456")
                          patch({ account: "Demo shopper" });
                      }}
                    />
                  )}
                  <button onClick={shop}>Continue as guest</button>
                </>
              )}
              <History go={go} />
            </div>
          )}
          {panel === "Checkout" && <Checkout go={go} />}
          {panel === "Done" && (
            <div className="stack">
              <Logo seal />
              <h2>All wrapped up!</h2>
              <p>
                Demo payment complete. No money was charged or messages sent.
              </p>
              <History go={go} />
            </div>
          )}
          {panel === "Owner" && <Admin go={go} />}
        </div>
      </dialog>
    </MotionConfig>
  );
}
