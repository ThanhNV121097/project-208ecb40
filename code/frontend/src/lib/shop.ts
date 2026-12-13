/**
 * What this shop's records are, as the pages read them. The fields are the
 * ones src/data/schema.json declares; change both together.
 */
export interface Product {
  id: string;
  name: string;
  category: string;
  /** The price of the smallest size: the "from" price on a card. */
  price: number;
  size_1?: string;
  size_2?: string;
  price_2?: number;
  size_3?: string;
  price_3?: number;
  /** The one line a buyer compares by, under the name. */
  fact?: string;
  description?: string;
  ingredients?: string;
  allergens?: string;
  storage?: string;
  /** Days of notice: 1 means tomorrow morning. */
  lead_days?: number;
  tag?: string;
  status?: string;
  image?: string;
  /** Where `image` is held in a frame of another shape: CSS object-position. */
  image_focus?: string;
  image_back?: string;
  image_detail?: string;
}

/** One size a product comes in: "Ø 15 cm · serves 6–8" at 420.000 ₫. */
export interface Size {
  /** The whole label, as the cart carries it. */
  label: string;
  /** The part before the dot: "Ø 15 cm". */
  name: string;
  /** The part after it: "serves 6–8", or "" when there is none. */
  serves: string;
  price: number;
}

export function sizesOf(p: Product): Size[] {
  const raw: [string | undefined, number | undefined][] = [
    [p.size_1, p.price], [p.size_2, p.price_2], [p.size_3, p.price_3],
  ];
  return raw.flatMap(([label, price]) => {
    if (!label || price === undefined || price === null) return [];
    const [name, ...rest] = label.split(" · ");
    return [{ label, name, serves: rest.join(" · "), price }];
  });
}

/** The smallest price a product is sold at. */
export function fromPrice(p: Product): number {
  const prices = sizesOf(p).map((s) => s.price);
  return prices.length > 0 ? Math.min(...prices) : p.price;
}

/** Every picture a product has, the main one first. */
export function picturesOf(p: Product): string[] {
  return [p.image, p.image_back, p.image_detail].filter((s): s is string => Boolean(s));
}

export interface Department {
  id: string;
  name: string;
  line?: string;
  image?: string;
}

export interface Review {
  id: string;
  product: string;
  name: string;
  rating: number;
  date?: string;
  text: string;
}

export interface Member {
  id: string;
  name: string;
  role?: string;
  line?: string;
}

/** The shop's ordering rules, read from the one record in src/data/shop.json. */
export interface Rules {
  id: string;
  /** Comma-separated, as the owner types them in the management form. */
  delivery_zones?: string;
  delivery_fee: number;
  free_delivery_from: number;
  min_order: number;
  cutoff_hour: number;
  delivery_slots?: string;
  pickup_slots?: string;
  bank_name?: string;
  bank_account?: string;
  bank_holder?: string;
  transfer_note?: string;
  payment_rule?: string;
  change_rule?: string;
}

export type OrderStatus = "new" | "confirmed" | "baking" | "out_for_delivery" | "delivered" | "cancelled";

export interface OrderLine {
  id: string;
  name: string;
  variant?: string;
  price: number;
  qty: number;
}

export interface Order {
  id: string;
  number: string;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  fulfilment: "delivery" | "pickup";
  date?: string;
  slot?: string;
  lines?: string;
  items?: string[];
  item_count?: number;
  subtotal: number;
  delivery_fee: number;
  total: number;
  payment: "bank_transfer" | "cash_on_delivery";
  paid?: boolean;
  status: OrderStatus;
  cake_message?: string;
  note?: string;
  created_at?: string;
}

/** The lines of an order, kept as JSON text in its record. */
export function linesOf(order: Pick<Order, "lines">): OrderLine[] {
  try {
    const v = JSON.parse(order.lines ?? "[]") as unknown;
    return Array.isArray(v) ? (v as OrderLine[]) : [];
  } catch {
    return [];
  }
}

/** An average and a count, worked out from the reviews and never typed. */
export function ratingOf(reviews: readonly Pick<Review, "rating">[]): { average: number; count: number } {
  if (reviews.length === 0) return { average: 0, count: 0 };
  const sum = reviews.reduce((n, r) => n + r.rating, 0);
  return { average: Math.round((sum / reviews.length) * 10) / 10, count: reviews.length };
}

/** A list the owner types as "a, b, c": the items, trimmed, none empty. */
export function commaList(text: string | undefined): string[] {
  return (text ?? "").split(",").map((s) => s.trim()).filter(Boolean);
}

/** One link of the header, as content.json holds it. */
export interface NavItem {
  label: string;
  href: string;
}

/** One photograph of the hero, with its own line and button. */
export interface Slide {
  headline: string;
  line?: string;
  cta: string;
  href: string;
  image?: string;
}

/** One of the three promises under the hero: a photograph with words on it. */
export interface Promise {
  title: string;
  cta: string;
  href: string;
  image?: string;
}
