import { T } from "../editable";
import { STEPS, stepOf } from "../lib/checkout";
import type { OrderStatus } from "../lib/shop";

/**
 * WHERE AN ORDER IS, AS ONE LINE: five segments, the ones behind us filled
 * in brown, the one we are at in bold. A pick-up order has no rider, so its
 * fourth step reads "Ready to collect". A cancelled order has no line.
 */
export default function StatusSteps({ status, fulfilment, className = "" }: {
  status: OrderStatus;
  fulfilment: "delivery" | "pickup";
  className?: string;
}) {
  const at = stepOf(status);
  if (at < 0) return null;
  return (
    <ol data-testid="status-steps" aria-label="Order progress" className={`grid grid-cols-5 gap-2 ${className}`}>
      {STEPS.map((s, i) => {
        const label = s === "out_for_delivery" && fulfilment === "pickup" ? "ready" : s;
        return (
          <li key={s} aria-current={i === at ? "step" : undefined} className="flex flex-col gap-2">
            <span className={`h-1.5 rounded-full ${i <= at ? "bg-accent" : "bg-line"}`} />
            <T k={`status.${label}`} className={`text-xs leading-tight sm:text-sm ${i === at ? "font-semibold text-ink" : i < at ? "text-ink" : "text-ink-soft"}`} />
          </li>
        );
      })}
    </ol>
  );
}
