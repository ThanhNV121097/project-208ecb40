import { Link, useParams } from "react-router-dom";
import { T, useContent } from "../editable";
import { useCollection, useRecord } from "../data";
import { useRecordMeta } from "../seo";
import { formatDate, formatPrice } from "../lib/format";
import { hasBank } from "../lib/mock/orders";
import { linesOf, type Order as Item, type Product } from "../lib/shop";
import { useRules } from "../lib/useBag";
import Icon from "../components/Icon";
import PageBand from "../components/PageBand";
import { brown, white } from "../components/ProductCard";
import ProductImage from "../components/ProductImage";
import StatusSteps from "../components/StatusSteps";

/**
 * AFTER THE ORDER — and any day after it. The answer comes first and
 * largest, over a photograph: what is happening to this order now. Under it
 * the five steps as one line with where it is, then what was ordered with
 * its pictures and what it came to, and at the right, on the cream, when
 * and where it is going, how it is paid, and who to ask.
 */
export default function Order() {
  const { id } = useParams();
  const { item } = useRecord<Item>("orders", id);
  const key = item ? (item.status === "out_for_delivery" && item.fulfilment === "pickup" ? "ready" : item.status) : "new";
  const headline = useContent<string>(`pages.order.status_${key}`);
  useRecordMeta(item ? { name: `${headline} · ${item.number} · ${item.name}` } : null, "pages.order.description");
  const products = useCollection<Product>("products", { pageSize: 100 }).items;
  const rules = useRules();
  if (!item) {
    return (
      <div className="flex flex-col items-center gap-6 py-24 text-center">
        <T k="pages.order.missing" as="h1" className="text-[length:var(--size-h1)] text-ink" />
        <Link to="/shop" className={brown}><T k="pages.order.back" /></Link>
      </div>
    );
  }
  const lines = linesOf(item);
  const pickup = item.fulfilment === "pickup";
  const bank = item.payment === "bank_transfer";
  return (
    <div className="pb-10">
      <PageBand
        image="/images/s-croissants-tray.webp"
        title={<h1 data-testid="order-headline" className="text-[length:var(--size-h1)] leading-[1.1]"><T k={`pages.order.status_${key}`} /></h1>}
        line={<T k={`pages.order.status_${key}_line`} />}
      >
        <p className="rounded-[var(--radius-sm)] bg-[var(--pill-light)] px-4 py-2 text-sm font-medium text-ink">
          <T k="pages.order.ref" /> <span data-testid="order-number" className="tabular-nums">{item.number}</span>
        </p>
      </PageBand>

      <StatusSteps status={item.status} fulfilment={item.fulfilment} className="mt-10" />

      <div className="mt-12 grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-14">
        <section data-record={`orders:${item.id}`}>
          <T k="pages.order.ordered" as="h2" className="mb-5 text-2xl text-ink" />
          <ul className="divide-y divide-line border-y border-line">
            {lines.map((l) => (
              <li key={`${l.id}-${l.variant ?? ""}`} className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-4 py-4 text-sm">
                <Link to={`/shop/${l.id}`}><ProductImage src={products.find((p) => p.id === l.id)?.image} alt={l.name} aspect="1/1" sizes="72px" /></Link>
                <span className="min-w-0">
                  <span className="line-clamp-2 break-words font-medium text-ink"><span className="tabular-nums text-ink-soft">{l.qty} ×</span> {l.name}</span>
                  {l.variant && <span className="mt-0.5 block text-ink-soft">{l.variant}</span>}
                </span>
                <span className="text-base font-semibold tabular-nums text-ink">{formatPrice(l.price * l.qty)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-5 ml-auto max-w-xs space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-ink-soft"><T k="pages.order.subtotal" /></dt><dd className="tabular-nums">{formatPrice(item.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-ink-soft"><T k="pages.order.delivery" /></dt><dd className="tabular-nums">{item.delivery_fee === 0 ? <T k="pages.order.free" /> : formatPrice(item.delivery_fee)}</dd></div>
            <div className="flex items-baseline justify-between border-t border-line pt-3"><dt className="text-ink-soft"><T k="pages.order.total" /></dt><dd className="text-2xl font-semibold tabular-nums tracking-tight">{formatPrice(item.total)}</dd></div>
          </dl>
        </section>

        <aside className="flex flex-col gap-6 rounded bg-surface p-6 text-sm text-ink">
          <div className="flex flex-col gap-3">
            <p className="flex items-start gap-3"><Icon name="date" size={18} className="mt-0.5 text-ink-soft" />
              <span><T k="pages.order.baked_for" /> <span className="font-medium">{formatDate(item.date)}</span>{item.slot && <span className="tabular-nums">, {item.slot}</span>}</span></p>
            {pickup ? (
              <p className="flex items-start gap-3"><Icon name="store" size={18} className="mt-0.5 text-ink-soft" />
                <span><T k="pages.order.collect" /><span className="mt-1 block text-ink-soft"><T k="pages.order.collect_note" /></span></span></p>
            ) : (
              <p className="flex items-start gap-3"><Icon name="address" size={18} className="mt-0.5 text-ink-soft" />
                <span><T k="pages.order.deliver_to" /> <span className="font-medium">{item.address}</span></span></p>
            )}
            {item.cake_message && (
              <p className="flex items-start gap-3"><Icon name="edit" size={18} className="mt-0.5 text-ink-soft" />
                <span><T k="pages.order.message" />: <span className="font-medium">“{item.cake_message}”</span></span></p>
            )}
          </div>

          <div className="border-t border-line pt-5">
            <T k="pages.order.pay_title" as="h3" className="mb-3 text-lg" />
            {bank ? (
              item.paid ? (
                <p className="flex items-start gap-3"><Icon name="check" size={18} className="mt-0.5 text-accent" /><T k="pages.order.pay_bank_done" /></p>
              ) : hasBank(rules) ? (
                <dl className="grid gap-1.5 sm:grid-cols-[auto_1fr] sm:gap-x-5">
                  <dt className="text-ink-soft"><T k="pages.checkout.bank" /></dt><dd className="font-medium">{rules.bank_name}</dd>
                  <dt className="text-ink-soft"><T k="pages.checkout.account" /></dt><dd className="font-medium tabular-nums">{rules.bank_account}</dd>
                  <dt className="text-ink-soft"><T k="pages.checkout.holder" /></dt><dd className="font-medium">{rules.bank_holder}</dd>
                  <dt className="text-ink-soft"><T k="pages.checkout.transfer_note" /></dt><dd className="font-medium tabular-nums">{item.number}</dd>
                </dl>
              ) : (
                <p className="flex items-start gap-3"><Icon name="wallet" size={18} className="mt-0.5 text-ink-soft" /><T k="pages.order.pay_bank_pending" /></p>
              )
            ) : (
              <p className="flex items-start gap-3"><Icon name="cash" size={18} className="mt-0.5 text-ink-soft" /><span><T k={pickup ? "pages.order.pay_cod_pickup" : "pages.order.pay_cod_line"} /></span></p>
            )}
          </div>

          <div className="border-t border-line pt-5">
            <T k="pages.order.help_title" as="h3" className="mb-2 text-lg" />
            <T k="pages.order.help_line" as="p" className="text-ink-soft" />
            <p className="mt-4 flex flex-wrap gap-3">
              <Link to="/contact" className={`inline-flex items-center gap-2 ${white}`}><Icon name="chat" size={16} /><T k="pages.order.contact" /></Link>
              <Link to="/account" className="inline-flex items-center gap-2 px-2 py-2.5 text-sm text-ink-soft underline-offset-4 hover:underline"><T k="pages.order.all_orders" /></Link>
            </p>
            {item.created_at && <p className="mt-4 text-xs text-ink-soft"><T k="pages.order.placed" /> <span className="tabular-nums">{formatDate(item.created_at)}</span></p>}
          </div>
        </aside>
      </div>
    </div>
  );
}
