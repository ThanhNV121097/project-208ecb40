import { saveRecord, type Row } from "../../data";
import { nextOrderNumber, type Fulfilment } from "../checkout";
import type { Order, OrderLine, Rules } from "../shop";

/**
 * The design's order desk: an order is a record in the `orders` collection,
 * written by the checkout and listed in the management area, newest first.
 * After approval the backend replaces this module behind the same name.
 */
export interface OrderInput {
  name: string;
  phone: string;
  email: string;
  address: string;
  fulfilment: Fulfilment;
  date: string;
  slot: string;
  lines: OrderLine[];
  subtotal: number;
  delivery_fee: number;
  total: number;
  payment: Order["payment"];
  cake_message: string;
  note: string;
}

export async function placeOrder(input: OrderInput, existingNumbers: readonly string[]): Promise<Order> {
  const number = nextOrderNumber(existingNumbers);
  const row = {
    ...input,
    id: number.toLowerCase(),
    number,
    lines: JSON.stringify(input.lines),
    items: input.lines.map((l) => `${l.qty} × ${l.name}${l.variant ? ` · ${l.variant.split(" · ")[0]}` : ""}`),
    item_count: input.lines.reduce((n, l) => n + l.qty, 0),
    paid: false,
    status: "new",
    _source: "assumed",
  } satisfies Row;
  return (await saveRecord("orders", row)) as unknown as Order;
}

/** The line the order page shows under "how to pay": the bank's own words, or what happens instead. */
export function hasBank(rules: Pick<Rules, "bank_name" | "bank_account" | "bank_holder"> | undefined): boolean {
  return Boolean(rules?.bank_name && rules.bank_account && rules.bank_holder);
}
