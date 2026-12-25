import { useState } from "react";
import {
  available,
  initial,
  patch,
  useShop,
  Order,
  total,
  money,
  describe,
  fresh,
  problem,
  sizes,
} from "./shop";
type Nav = { go: (screen: string) => void };
const modes = ["Standard", "Scheduled", "Express"];
const date = (now: number, days = 0) =>
  new Date(now + 19800000 + days * 86400000).toISOString().slice(0, 10);
const minute = 60000;
function orderInfo(o: Order) {
  return (
    <>
      <b>
        {o.id} · {o.source} · {money(o.amount)}
      </b>
      <small>{o.delivery}</small>
      {o.details.map((d, i) => (
        <small key={i}>{d}</small>
      ))}
    </>
  );
}
export function History({ go }: Nav) {
  const { orders, catalog } = useShop();
  return (
    <>
      {orders
        .filter((o) => o.source === "Website")
        .map((o) => (
          <div className="record" key={o.id}>
            {orderInfo(o)}
            <strong>{o.status}</strong>
            <button
              className="under"
              onClick={() => {
                patch({ cart: [...useShop.getState().cart, ...o.items] });
                go("Bag");
              }}
            >
              Reorder at current prices
            </button>
          </div>
        ))}
    </>
  );
}
export function Checkout({ go }: Nav) {
  const { cart, orders, catalog, account, address, offset } = useShop();
  const now = Date.now() + offset,
    c = available(catalog, orders, now);
  const [pin, P] = useState("110001"),
    [mode, M] = useState(0),
    [when, W] = useState(""),
    [gift, G] = useState(true),
    [anon, A] = useState(false),
    [note, N] = useState(""),
    [start, S] = useState(now),
    [error, E] = useState(""),
    [pay, Y] = useState("UPI");
  const zone = c.zones.find((z) => z.pin === pin),
    fee = zone?.rates[mode] ?? -1;
  const day = date(now),
    cut =
      Date.parse(day + "T00:00:00+05:30") + (zone?.cutoff ?? 0) * 60 * minute;
  const end = Math.min(start + 15 * minute, mode === 2 ? cut : Infinity),
    left = Math.ceil((end - now) / 1000);
  const sum = total(cart, c) + Math.max(0, fee);
  const arrival = mode === 2 ? day : mode === 1 ? when : date(now, zone?.days);
  const soldOut =
    mode !== 0 &&
    orders.some(
      (o) =>
        o.status !== "Cancelled" &&
        o.address.endsWith(" " + pin) &&
        o.delivery === modes[mode] + " · " + arrival,
    );
  const issue =
    problem(cart, c) ||
    (soldOut
      ? "This demo slot is booked. Choose another delivery option."
      : !zone
        ? "Outside our delivery zones"
        : fee < 0
          ? "Choose an available delivery option"
          : mode === 2 && cut <= now
            ? "Express cutoff has passed"
            : mode === 1 && when < date(now, 1)
              ? "Choose a future date"
              : "");
  return (
    <form
      className="split"
      onSubmit={(e) => {
        e.preventDefault();
        if (issue || end <= Date.now() + offset || error) return;
        const f = new FormData(e.currentTarget),
          read = (s: string) => String(f.get(s) || "").trim();
        if (
          !read("buyer") ||
          !read("address") ||
          (gift && !read("recipient"))
        ) {
          E("Complete delivery details.");
          return;
        }
        const o: Order = {
          id: "LT-" + (orders.length + 1),
          source: "Website",
          buyer: read("buyer"),
          recipient: gift ? read("recipient") : read("buyer"),
          address: read("address") + " " + pin,
          note: gift ? note : "",
          anonymous: gift && anon,
          status: "Paid",
          delivery: modes[mode] + " · " + arrival,
          items: cart,
          details: cart.map((b) => describe(b, c)),
          amount: sum,
          expires: 0,
          slot: 0,
        };
        patch({
          orders: [o, ...orders],
          cart: [],
          address: account ? read("address") : address,
        });
        go("Done");
      }}
    >
      <div className="stack">
        <h2>Delivery</h2>
        <small>{account || "Guest checkout"} · Fictional details only</small>
        <label>
          Sender
          <input required name="buyer" defaultValue={account || "Asha"} />
        </label>
        <label>
          <input
            type="checkbox"
            checked={gift}
            onChange={(e) => G(e.target.checked)}
          />{" "}
          Send as a surprise gift
        </label>
        {gift && (
          <>
            <label>
              Recipient
              <input required name="recipient" defaultValue="Mira" />
            </label>
            <label>
              Gift note
              <textarea
                placeholder="For all the times you showed up…"
                value={note}
                onChange={(e) => N(e.target.value)}
              />
            </label>
            <label>
              <input
                type="checkbox"
                checked={anon}
                onChange={(e) => A(e.target.checked)}
              />{" "}
              Hide sender’s name
            </label>
          </>
        )}
        <label>
          Delivery address
          <input
            required
            name="address"
            defaultValue={address || "12 Rose Lane"}
          />
        </label>
        <label>
          PIN code
          <input required value={pin} onChange={(e) => P(e.target.value)} />
        </label>
        <small>
          Try {c.zones.map((z) => z.pin).join(" or ")} · Times in IST
        </small>
        {zone &&
          modes.map(
            (m, i) =>
              zone.rates[i] >= 0 && (
                <button
                  key={m}
                  type="button"
                  className="option row"
                  aria-pressed={mode === i}
                  onClick={() => M(i)}
                >
                  {m} {i === 2 ? "· by " + zone.cutoff + ":00 cutoff" : ""}
                  <b>{money(zone.rates[i])}</b>
                </button>
              ),
          )}
        {mode === 1 && (
          <label>
            Delivery date
            <input
              type="date"
              required
              min={date(now, 1)}
              value={when}
              onChange={(e) => W(e.target.value)}
            />
          </label>
        )}
      </div>
      <div className="stack">
        <h2>Review & pay</h2>
        {gift && (
          <>
            <div className="note">
              {note || "With love ♡"}
              <small>{anon ? "Anonymous gift" : "Signed by sender"}</small>
            </div>
            <small>
              Only the sender gets receipts and updates. Recipient contact is
              limited to delivery needs.
            </small>
          </>
        )}
        {cart.map((b, i) => (
          <small key={i}>{describe(b, c)}</small>
        ))}
        {issue ? (
          <strong role="alert">{issue}</strong>
        ) : (
          <>
            <b>
              Delivery · {arrival} · {money(fee)}
            </b>
            <h3>Total {money(sum)}</h3>
          </>
        )}
        <label>
          Demo payment
          <select value={pay} onChange={(e) => Y(e.target.value)}>
            {["UPI", "Cards", "Net banking", "Wallet"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        {error || left <= 0 ? (
          <>
            <b>{error || "Reservation expired"}</b>
            <button
              key="retry"
              type="button"
              className="outline"
              onClick={() => {
                S(now);
                E("");
              }}
            >
              Retry reservation
            </button>
          </>
        ) : (
          <>
            <small>
              Demo hold · {Math.floor(left / 60)}m {left % 60}s
            </small>
            <button key="payment" className="primary" disabled={!!issue}>
              Simulate payment · {pay}
            </button>
            <div className="row">
              <button
                type="button"
                onClick={() => E("Payment failed. Slot released.")}
              >
                Test failure
              </button>
              <button type="button" onClick={() => S(0)}>
                Test expiry
              </button>
            </div>
          </>
        )}
        <button type="button" onClick={() => go("Bag")}>
          Return to bag
        </button>
      </div>
    </form>
  );
}
export function Admin({ go }: Nav) {
  const { catalog, offset, orders } = useShop(),
    now = Date.now() + offset;
  const [draft, D] = useState(() => structuredClone(catalog)),
    [tab, T] = useState("Orders"),
    [msg, H] = useState(""),
    [product, I] = useState(0),
    [extra, Q] = useState(-1),
    [channel, C] = useState("WhatsApp"),
    [paid, P] = useState(false),
    [buyer, B] = useState("Guest"),
    [phone, F] = useState(""),
    [notes, L] = useState(""),
    [size, Z] = useState(1);
  const c = available(catalog, orders, now);
  function rerender() {
    D({ ...draft });
    H("");
  }
  function num(
    name: string,
    value: number,
    write: (v: number) => void,
    min = 0,
    max = 99999,
  ) {
    return (
      <label>
        {name}
        <input
          required
          type="number"
          min={min}
          max={max}
          value={value}
          onChange={(e) => {
            write(Number(e.target.value));
            rerender();
          }}
        />
      </label>
    );
  }
  function update(o: Order, status: string) {
    patch({
      orders: orders.map((x) => (x.id === o.id ? { ...x, status } : x)),
    });
  }
  const active = orders.filter(
    (o) => !["Cancelled", "Unpaid"].includes(o.status),
  );
  const item = fresh(product);
  item.size = size;
  item.flowers = Array([3, 5, 7, 12][size]).fill(product);
  if (extra >= 0) item.extras[extra] = 1;
  const issue = problem([item], c);
  function record() {
    if (issue) return;
    const o: Order = {
      id: "LT-" + (orders.length + 1),
      source: channel,
      buyer,
      recipient: buyer,
      address: phone,
      anonymous: false,
      delivery: "Arrange with sender",
      amount: total([item], c),
      note: notes,
      items: [item],
      details: [describe(item, c)],
      status: paid ? "Paid" : "Unpaid",
      expires: now + 1440 * minute,
      slot: 0,
    };
    patch({ orders: [o, ...orders] });
    T("Orders");
  }
  return (
    <div className="stack admin">
      <h2>Owner studio</h2>
      <small>
        Local demo · {active.length} paid orders ·{" "}
        {money(active.reduce((n, o) => n + o.amount, 0))} revenue
      </small>
      <div className="choices">
        {["Orders", "New order", "Products", "Gifts", "Sizes", "Zones"].map(
          (x) => (
            <button
              key={x}
              className="option"
              aria-pressed={tab === x}
              onClick={() => {
                T(x);
                H("");
              }}
            >
              {x}
            </button>
          ),
        )}
      </div>
      {tab === "Orders" ? (
        <>
          {orders.length === 0 && (
            <p>No orders yet. Try checkout or add a chat order.</p>
          )}
          {orders.map((o) => {
            const expired = o.status === "Unpaid" && o.expires <= now;
            return (
              <div className="record" key={o.id}>
                {orderInfo(o)}
                <p>
                  {o.buyer} → {o.recipient} · {o.address}{" "}
                  {o.anonymous ? "· Anonymous" : ""}
                </p>
                {o.note}
                <p>
                  {expired
                    ? "Expired"
                    : o.status === "Unpaid"
                      ? "Unpaid · " +
                        Math.ceil((o.expires - now) / minute) +
                        " min stock hold"
                      : o.status}
                </p>
                {!expired && !["Cancelled", "Delivered"].includes(o.status) && (
                  <div className="row">
                    <button
                      className="under"
                      onClick={() =>
                        update(
                          o,
                          (
                            {
                              Unpaid: "Paid",
                              Paid: "Making",
                              Making: "Dispatched",
                              Dispatched: "Delivered",
                            } as Record<string, string>
                          )[o.status],
                        )
                      }
                    >
                      {" "}
                      {o.status === "Unpaid" ? "Mark paid" : "Advance status"}
                    </button>
                    <button onClick={() => update(o, "Cancelled")}>
                      Cancel order
                    </button>
                  </div>
                )}
              </div>
            );
          })}
          <button
            className="outline"
            onClick={() => patch({ offset: offset + 1440 * minute })}
          >
            Advance demo clock 24 hours
          </button>
        </>
      ) : tab === "New order" ? (
        <>
          <label>
            Channel
            <select value={channel} onChange={(e) => C(e.target.value)}>
              <option>WhatsApp</option>
              <option>Instagram</option>
            </select>
          </label>
          <label>
            Customer
            <input value={buyer} onChange={(e) => B(e.target.value)} />
          </label>
          <label>
            Contact or handle
            <input
              value={phone}
              placeholder="Demo handle only"
              onChange={(e) => F(e.target.value)}
            />
          </label>
          <label>
            Customisation & delivery notes
            <textarea value={notes} onChange={(e) => L(e.target.value)} />
          </label>
          <label>
            Bouquet
            <select value={product} onChange={(e) => I(+e.target.value)}>
              {c.products.map((p, i) => (
                <option key={i} value={i}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Size
            <select value={size} onChange={(e) => Z(+e.target.value)}>
              {sizes.map((x, i) => (
                <option key={i} value={i}>
                  {x}
                </option>
              ))}
            </select>
          </label>
          <label>
            Optional extra
            <select value={extra} onChange={(e) => Q(+e.target.value)}>
              <option value="-1">None</option>
              {c.gifts.map((g, i) => (
                <option key={i} value={i}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <input
              type="checkbox"
              checked={paid}
              onChange={(e) => P(e.target.checked)}
            />{" "}
            Paid in full
          </label>
          <button
            disabled={!!issue || !buyer.trim()}
            className="primary"
            onClick={record}
          >
            {issue || "Record order · " + money(total([item], c))}
          </button>
        </>
      ) : (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            const stock = available(draft, orders, now);
            if ([...stock.products, ...stock.gifts].some((x) => x.stock < 0)) {
              H("Stock cannot fall below committed units.");
              return;
            }
            if (
              new Set(draft.zones.map((z) => z.pin)).size !== draft.zones.length
            ) {
              H("Use distinct PIN codes.");
              return;
            }
            patch({ catalog: structuredClone(draft) });
            H("Saved to demo store.");
          }}
        >
          {tab === "Products" &&
            draft.products.map((p, i) => (
              <div className="record" key={i}>
                <label>
                  Name
                  <input
                    required
                    value={p.name}
                    onChange={(e) => {
                      p.name = e.target.value;
                      rerender();
                    }}
                  />
                </label>
                <div className="pairs">
                  {num("Base price ₹", p.price, (v) => (p.price = v), 251)}
                  {num("Total units", p.stock, (v) => (p.stock = v))}
                </div>
                <small>{c.products[i].stock} available</small>
                <label>
                  <input
                    type="checkbox"
                    checked={p.active}
                    onChange={(e) => {
                      p.active = e.target.checked;
                      rerender();
                    }}
                  />{" "}
                  Listed
                </label>
                <label>
                  Replace photo (under 500 KB)
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      if (f.size > 500000) {
                        H("Choose a smaller photo");
                        return;
                      }
                      const reader = new FileReader();
                      reader.onload = () => {
                        p.photo = String(reader.result);
                        rerender();
                      };
                      reader.readAsDataURL(f);
                    }}
                  />
                </label>
              </div>
            ))}
          {tab === "Gifts" &&
            draft.gifts.map((g, i) => (
              <div key={i} className="record">
                <b>
                  {g.name} · {c.gifts[i].stock} available
                </b>
                <div className="pairs">
                  {num("Price ₹", g.price, (v) => (g.price = v))}
                  {num("Points", g.points, (v) => (g.points = v), 1)}
                  {num("Total units", g.stock, (v) => (g.stock = v))}
                </div>
              </div>
            ))}
          {tab === "Sizes" &&
            sizes.map((x, i) => (
              <div className="record" key={i}>
                <b>{x}</b>
                <div className="pairs">
                  {num(
                    "Gift limit",
                    draft.limits[i],
                    (v) => (draft.limits[i] = v),
                    0,
                    24,
                  )}
                  {num(
                    "Price adjustment ₹",
                    draft.fees[i],
                    (v) => (draft.fees[i] = v),
                    -250,
                  )}
                </div>
              </div>
            ))}
          {tab === "Zones" && (
            <>
              <p>Enter −1 to disable a service.</p>
              {draft.zones.map((z, i) => (
                <div key={i} className="record">
                  <label>
                    PIN code
                    <input
                      required
                      pattern="[0-9]{6}"
                      value={z.pin}
                      onChange={(e) => {
                        z.pin = e.target.value;
                        rerender();
                      }}
                    />
                  </label>
                  <div className="pairs">
                    {z.rates.map((r, j) => (
                      <div key={j}>
                        {num(modes[j] + " ₹", r, (v) => (z.rates[j] = v), -1)}
                      </div>
                    ))}
                    {num(
                      "Express cutoff hour",
                      z.cutoff,
                      (v) => (z.cutoff = v),
                      1,
                      23,
                    )}
                    {num("Standard days", z.days, (v) => (z.days = v), 1, 60)}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      draft.zones.splice(i, 1);
                      rerender();
                    }}
                  >
                    Remove zone
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => {
                  draft.zones.push({
                    pin: "",
                    rates: [80, 100, -1],
                    cutoff: 16,
                    days: 3,
                  });
                  rerender();
                }}
              >
                + Add zone
              </button>
            </>
          )}
          <button className="primary">Save changes</button>
          <output>{msg}</output>
        </form>
      )}
      <button
        onClick={() => {
          if (confirm("Reset this demo session?")) {
            patch(initial());
            go("");
          }
        }}
      >
        Reset demo data
      </button>
    </div>
  );
}
