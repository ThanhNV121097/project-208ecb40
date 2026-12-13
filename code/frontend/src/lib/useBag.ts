import { useCollection, useRecord } from "../data";
import { useCart, type CartLine } from "./cart";
import { useDemo } from "./demo";
import { sizesOf, type Product, type Rules } from "./shop";

/** The rules until the record arrives, so a total is never computed from nothing. */
const FALLBACK: Rules = {
  id: "main", delivery_fee: 30000, free_delivery_from: 500000, min_order: 150000, cutoff_hour: 21,
  delivery_zones: "", delivery_slots: "", pickup_slots: "",
};

/** The shop's ordering rules: delivery charge, free threshold, cut-off, windows. */
export function useRules(): Rules {
  return useRecord<Rules>("shop", "main").item ?? FALLBACK;
}

const EXAMPLE: [string, number][] = [["red-velvet-cake", 1], ["butter-croissant", 1], ["country-sourdough", 1]];

/**
 * What is in the bag, for a page that draws it. A visitor looking at the
 * design (the Studio, the walk) has put nothing in it, so there it is three
 * real lines; a real visitor with an empty bag sees the empty bag.
 */
export function useBag(): { lines: CartLine[]; count: number; total: number; example: boolean } {
  const cart = useCart();
  const demo = useDemo();
  const products = useCollection<Product>("products", { pageSize: 100 }).items;
  if (!(demo && cart.lines.length === 0) || products.length === 0) {
    return { lines: cart.lines, count: cart.count, total: cart.total, example: false };
  }
  const lines: CartLine[] = EXAMPLE.flatMap(([id, qty]) => {
    const p = products.find((x) => x.id === id);
    const size = p ? sizesOf(p)[Math.min(1, sizesOf(p).length - 1)] : undefined;
    return p && size ? [{ id: p.id, name: p.name, price: size.price, image: p.image, variant: size.label, qty }] : [];
  });
  return {
    lines, example: true,
    count: lines.reduce((n, l) => n + l.qty, 0),
    total: lines.reduce((n, l) => n + l.price * l.qty, 0),
  };
}
