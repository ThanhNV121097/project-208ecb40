import { useContent } from "../editable";
import { saveRecord, type Row } from "../data";
import { advance } from "../lib/checkout";
import type { Order } from "../lib/shop";
import { Button } from "./admin";

/**
 * THE ONE BUTTON AN ORDER NEEDS: it says what the next step is (Confirm,
 * Start baking, Send out, Mark delivered) and takes the order there. Confirming
 * a bank transfer also marks the money received; delivering cash does.
 * A delivered or cancelled order has nothing left to do.
 */
export default function AdminNextStep({ order }: { order: Order }) {
  const labels: Record<string, string> = {
    new: useContent("pages.admin.step.new"),
    confirmed: useContent("pages.admin.step.confirmed"),
    baking: useContent("pages.admin.step.baking"),
    out_for_delivery: useContent("pages.admin.step.out_for_delivery"),
  };
  const done = useContent<string>("pages.admin.step.done");
  const patch = advance(order);
  if (!patch) return <span className="text-sm text-ink-soft">{done}</span>;
  return (
    <Button kind="primary" icon="check" data-testid={`next-${order.id}`}
      onClick={() => { void saveRecord("orders", { ...(order as unknown as Row), ...patch }); }}>
      {labels[order.status] ?? done}
    </Button>
  );
}
