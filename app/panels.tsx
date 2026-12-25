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
