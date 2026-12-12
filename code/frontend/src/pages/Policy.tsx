import { T } from "../editable";
import { commaList } from "../lib/shop";
import { useRules } from "../lib/useBag";
import { formatPrice, formatTime } from "../lib/format";
import PolicyPage from "../components/PolicyPage";

/** One of the four policy pages; the delivery page also shows the shop's real numbers. */
export default function Policy({ name }: { name: string }) {
  return (
    <PolicyPage name={name}>
      {name === "delivery" && <DeliveryNumbers />}
    </PolicyPage>
  );
}

/** The delivery numbers, read from the same record the cart and the checkout use. */
function DeliveryNumbers() {
  const rules = useRules();
  const rows: [string, string][] = [
    ["fee", formatPrice(rules.delivery_fee)],
    ["free", formatPrice(rules.free_delivery_from)],
    ["min", formatPrice(rules.min_order)],
    ["cutoff", formatTime(new Date(2000, 0, 1, rules.cutoff_hour))],
  ];
  return (
    <section data-testid="delivery-numbers" className="mx-auto mt-16 max-w-[60rem] rounded bg-surface px-6 py-12 sm:px-10">
      <T k="policies.delivery.rules.title" as="h2" className="mb-8 text-2xl text-ink" />
      <ul className="grid gap-x-10 gap-y-5 text-sm sm:grid-cols-2">
        {rows.map(([k, v]) => (
          <li key={k} className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
            <span className="text-ink-soft"><T k={`policies.delivery.rules.${k}`} /></span>
            <span className="text-base font-semibold tabular-nums text-ink">{v}</span>
          </li>
        ))}
        <li className="sm:col-span-2">
          <p className="mb-3 text-ink-soft"><T k="policies.delivery.rules.zones" /></p>
          <p className="flex flex-wrap gap-2">{commaList(rules.delivery_zones).map((z) => <span key={z} className="rounded-full bg-ground px-3 py-1 text-ink">{z}</span>)}</p>
        </li>
        <li>
          <p className="mb-3 text-ink-soft"><T k="policies.delivery.rules.delivery_slots" /></p>
          <p className="flex flex-wrap gap-2">{commaList(rules.delivery_slots).map((z) => <span key={z} className="rounded-full bg-ground px-3 py-1 tabular-nums text-ink">{z}</span>)}</p>
        </li>
        <li>
          <p className="mb-3 text-ink-soft"><T k="policies.delivery.rules.pickup_slots" /></p>
          <p className="flex flex-wrap gap-2">{commaList(rules.pickup_slots).map((z) => <span key={z} className="rounded-full bg-ground px-3 py-1 tabular-nums text-ink">{z}</span>)}</p>
        </li>
      </ul>
    </section>
  );
}
