import { commaList, type OrderStatus, type Product, type Rules } from "./shop";

/**
 * What the checkout works out, kept out of the page so it can be tested:
 * the delivery charge and when it is free, the earliest day a bake can be
 * ready, the order number, and the next step of an order's life.
 */
export type Fulfilment = "delivery" | "pickup";

/** The charge for getting the order to the customer: nothing for pick-up, nothing from the free threshold up. */
export function deliveryFee(subtotal: number, fulfilment: Fulfilment, rules: Pick<Rules, "delivery_fee" | "free_delivery_from">): number {
  if (fulfilment === "pickup" || subtotal <= 0) return 0;
  return subtotal >= rules.free_delivery_from ? 0 : rules.delivery_fee;
}

/** Delivery has a smallest order; pick-up has none. */
export function belowMinimum(subtotal: number, fulfilment: Fulfilment, rules: Pick<Rules, "min_order">): boolean {
  return fulfilment === "delivery" && subtotal > 0 && subtotal < rules.min_order;
}

/** How much more makes delivery free, or 0 when it already is (or the order is collected). */
export function toFreeDelivery(subtotal: number, fulfilment: Fulfilment, rules: Pick<Rules, "free_delivery_from">): number {
  if (fulfilment === "pickup") return 0;
  return Math.max(0, rules.free_delivery_from - subtotal);
}

export interface Totals {
  subtotal: number;
  fee: number;
  total: number;
}

export function orderTotals(lines: readonly { price: number; qty: number }[], fulfilment: Fulfilment, rules: Pick<Rules, "delivery_fee" | "free_delivery_from">): Totals {
  const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0);
  const fee = deliveryFee(subtotal, fulfilment, rules);
  return { subtotal, fee, total: subtotal + fee };
}

/** A date as the year-month-day an <input type="date"> and a record both use, in the visitor's own day. */
export function isoDay(d: Date): string {
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

/**
 * The first day an order can be ready. Each product asks for days of notice;
 * an order placed after the cut-off hour starts counting from tomorrow.
 */
export function earliestDay(now: Date, leadDays: number, cutoffHour: number): string {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const late = now.getHours() >= cutoffHour ? 1 : 0;
  start.setDate(start.getDate() + Math.max(0, leadDays) + late);
  return isoDay(start);
}

/** The longest notice among the things in the bag: the cake that needs two days holds the rolls back too. */
export function noticeDays(lines: readonly { id: string }[], products: readonly Pick<Product, "id" | "lead_days">[]): number {
  const days = lines.map((l) => products.find((p) => p.id === l.id)?.lead_days ?? 1);
  return days.length > 0 ? Math.max(...days) : 1;
}

export interface OrderDraft {
  name: string;
  phone: string;
  fulfilment: Fulfilment;
  address: string;
  district: string;
  slot: string;
  when: string;
  earliest: string;
}

/**
 * What is missing or wrong in an order before it is sent, by field: a name
 * and a phone always; an address and a district on the delivery list for a
 * delivery; a window; a day no earlier than the earliest. Empty means send it.
 */
export function validateOrder(d: OrderDraft, rules: Pick<Rules, "delivery_zones">, message: string): Record<string, string> {
  const bad: Record<string, string> = {};
  if (!d.name.trim()) bad.name = message;
  if (!d.phone.trim()) bad.phone = message;
  if (d.fulfilment === "delivery" && !d.address.trim()) bad.address = message;
  if (d.fulfilment === "delivery" && !servesZone(d.district, rules)) bad.district = message;
  if (!d.slot) bad.slot = message;
  if (d.when < d.earliest) bad.date = message;
  return bad;
}

/** Whether a district is on the delivery list, ignoring case. */
export function servesZone(district: string, rules: Pick<Rules, "delivery_zones">): boolean {
  const want = district.trim().toLowerCase();
  return want !== "" && commaList(rules.delivery_zones).some((z) => z.toLowerCase() === want);
}

/** The next order number: MB-1049 after MB-1048, whatever order the list is in. */
export function nextOrderNumber(numbers: readonly string[]): string {
  const highest = numbers.reduce((n, s) => {
    const v = Number(/(\d+)\s*$/.exec(s)?.[1] ?? 0);
    return v > n ? v : n;
  }, 1000);
  return `MB-${highest + 1}`;
}

const FLOW: OrderStatus[] = ["new", "confirmed", "baking", "out_for_delivery", "delivered"];

/** The step after this one, or null when the order is delivered or cancelled. */
export function nextStatus(status: OrderStatus): OrderStatus | null {
  const at = FLOW.indexOf(status);
  return at >= 0 && at < FLOW.length - 1 ? FLOW[at + 1] : null;
}

/**
 * What moving an order one step on changes. A bank transfer is confirmed
 * when the money shows, so confirming it marks it paid; cash is taken at the
 * door, so delivering it does. Null when there is no step left.
 */
export function advance(o: { status: OrderStatus; payment: "bank_transfer" | "cash_on_delivery"; paid?: boolean }): { status: OrderStatus; paid: boolean } | null {
  const status = nextStatus(o.status);
  if (!status) return null;
  const paid = Boolean(o.paid) || (status === "confirmed" && o.payment === "bank_transfer") || status === "delivered";
  return { status, paid };
}

/** How far along the five steps an order is, as an index; -1 for a cancelled one. */
export function stepOf(status: OrderStatus): number {
  return FLOW.indexOf(status);
}

export const STEPS = FLOW;
