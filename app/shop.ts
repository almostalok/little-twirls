import { create } from "zustand";
export const money = (n: number) => "₹" + n.toLocaleString("en-IN");
export const sizes = ["Petite", "Classic", "Signature", "Grand"],
  counts = [3, 5, 7, 12];
export const colors = ["Pink", "Lilac", "Peach", "Cherry"],
  papers = ["Blush", "Ivory", "Lavender"],
  bows = ["Cherry", "Rose", "Cream"];
export const seed = () => ({
  products: ["Pink Cloud", "Lilac Love", "Peach Crush", "Cherry Kiss"].map(
    (name, i) => ({
      name,
      stock: 10,
      price: [799, 849, 749, 899][i],
      active: true,
      photo: "",
    }),
  ),
  gifts: [
    "Ferrero Rocher",
    "Rose lipstick",
    "Mini perfume",
    "Makeup palette",
  ].map((name, i) => ({
    name,
    price: [70, 299, 399, 549][i],
    points: [1, 2, 3, 4][i],
    stock: 12,
  })),
  limits: [2, 4, 6, 10],
  fees: [-250, 0, 300, 750],
  zones: [
    { pin: "110001", rates: [80, 120, 200], cutoff: 17, days: 3 },
    { pin: "400001", rates: [130, 170, -1], cutoff: 15, days: 5 },
  ],
});
export type Catalog = ReturnType<typeof seed>;
export function fresh(i = 0) {
  return {
    id: i,
    size: 1,
    flowers: Array<number>(5).fill(i),
    paper: [0, 2, 1, 0][i],
    bow: [0, 1, 2, 0][i],
    extras: [0, 0, 0, 0],
  };
}
export type Bunch = ReturnType<typeof fresh>;
export const points = (b: Bunch, c: Catalog) =>
  b.extras.reduce((n, q, i) => n + q * c.gifts[i].points, 0);
export const price = (b: Bunch, c: Catalog) =>
  c.products[b.id].price +
  c.fees[b.size] +
  b.extras.reduce((n, q, i) => n + q * c.gifts[i].price, 0);
export const total = (items: Bunch[], c: Catalog) =>
  items.reduce((n, b) => n + price(b, c), 0);
export const describe = (b: Bunch, c: Catalog) =>
  [
    sizes[b.size],
    ...Array.from(new Set(b.flowers)).map(
      (f) =>
        b.flowers.filter((x) => x === f).length +
        " × " +
        colors[f % 4] +
        (f >= 4 ? " ribbon rose" : " chenille"),
    ),
    papers[b.paper] + " wrap",
    bows[b.bow] + " bow",
    ...b.extras.map((q, i) => (q ? q + " × " + c.gifts[i].name : "")),
  ]
    .filter(Boolean)
    .join(" · ");
export type Order = {
  id: string;
  items: Bunch[];
  source: string;
  buyer: string;
  recipient: string;
  address: string;
  note: string;
  anonymous: boolean;
  delivery: string;
  amount: number;
  status: string;
  expires: number;
  slot: number;
  details: string[];
};
export function available(c: Catalog, orders: Order[], now: number) {
  const copy = structuredClone(c);
  for (const o of orders)
    if (o.status !== "Cancelled" && (o.status !== "Unpaid" || o.expires > now))
      for (const b of o.items) {
        copy.products[b.id].stock--;
        b.extras.forEach((q, i) => (copy.gifts[i].stock -= q));
      }
  return copy;
}
export function problem(items: Bunch[], c: Catalog) {
  const left = structuredClone(c);
  for (const b of items) {
    const p = left.products[b.id];
    if (!p.active || --p.stock < 0)
      return p.name + " is unavailable in this quantity.";
    if (points(b, c) > c.limits[b.size])
      return sizes[b.size] + " is over its gift limit. Edit the bouquet.";
    for (const [i, q] of b.extras.entries())
      if ((left.gifts[i].stock -= q) < 0)
        return left.gifts[i].name + " is unavailable in this quantity.";
  }
  return "";
}
export const initial = () => ({
  catalog: seed(),
  orders: [] as Order[],
  cart: [] as Bunch[],
  saved: [] as number[],
  account: "",
  address: "",
  offset: 0,
});
export type Data = ReturnType<typeof initial>;
export const useShop = create<Data>(() => initial());
export const patch = useShop.setState;
