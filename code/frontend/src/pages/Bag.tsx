import { Link } from "react-router-dom";
import { T, useContent } from "../editable";
import { useCollection } from "../data";
import { usePageMeta } from "../seo";
import { lineKey, removeFromCart, setQuantity } from "../lib/cart";
import { earliestDay, noticeDays, toFreeDelivery } from "../lib/checkout";
import { formatDate, formatPrice } from "../lib/format";
import type { Product } from "../lib/shop";
import { useBag, useRules } from "../lib/useBag";
import Grid from "../components/Grid";
import Icon from "../components/Icon";
import ProductCard, { brown, cream } from "../components/ProductCard";
import ProductImage from "../components/ProductImage";
import QuantityStepper from "../components/QuantityStepper";
import SectionHead from "../components/SectionHead";

/**
 * THE CART, as a page: each line a row to read across — the product on its
 * pale tile, its name and size, how many, what it comes to — and beside them,
 * on the cream, what the order comes to, how far it is from free delivery,
 * the earliest day it can be ready, and THE PAIR: keep shopping, or check
 * out. An empty cart shows what to put in it.
 */
export default function Bag() {
  usePageMeta("pages.bag.title", "pages.bag.description");
  const { lines, total } = useBag();
  const rules = useRules();
  const products = useCollection<Product>("products", { pageSize: 100 }).items;
  const remove = useContent("pages.bag.remove");
  const left = toFreeDelivery(total, "delivery", rules);
  const ready = earliestDay(new Date(), noticeDays(lines, products), rules.cutoff_hour);
  const progress = rules.free_delivery_from > 0 ? Math.min(100, Math.round((total / rules.free_delivery_from) * 100)) : 100;
  return (
    <div className="py-10">
      <div className="mx-auto max-w-[40rem] text-center">
        <T k="pages.bag.heading" as="h1" className="block text-[length:var(--size-h1)] leading-[1.1] text-ink" />
        <T k="pages.bag.line" as="p" className="mx-auto mt-3 max-w-[30rem] text-sm leading-relaxed text-ink-soft" />
      </div>
      {lines.length === 0 ? <Empty /> : (
        <div className="mt-10 flex flex-col gap-10 lg:flex-row lg:items-start lg:gap-14">
          <ul className="min-w-0 flex-1 divide-y divide-line border-y border-line">
            {lines.map((l) => (
              <li key={lineKey(l)} data-testid={`bag-line-${l.id}`} className="grid grid-cols-[5.5rem_1fr] gap-x-5 gap-y-3 py-5 sm:grid-cols-[7rem_1fr_auto]">
                <Link to={`/shop/${l.id}`}><ProductImage src={l.image} alt={l.name} aspect="1/1" sizes="112px" /></Link>
                <div className="min-w-0">
                  <Link to={`/shop/${l.id}`} className="line-clamp-2 break-words text-base font-medium text-ink hover:underline">{l.name}</Link>
                  {l.variant && <p className="mt-1 text-sm text-ink-soft">{l.variant}</p>}
                  <p className="mt-2 text-sm tabular-nums text-ink-soft">{formatPrice(l.price)} <T k="pages.bag.each" /></p>
                  <button type="button" onClick={() => removeFromCart(lineKey(l))} aria-label={`${remove} ${l.name}`}
                    className="mt-3 inline-flex items-center gap-1.5 text-sm text-ink-soft underline-offset-4 hover:text-ink hover:underline">
                    <Icon name="remove" size={16} /><T k="pages.bag.remove" />
                  </button>
                </div>
                <div className="col-span-2 flex items-center justify-between gap-4 sm:col-span-1 sm:flex-col sm:items-end sm:justify-between">
                  <QuantityStepper value={l.qty} onChange={(q) => setQuantity(lineKey(l), q)} />
                  <p className="text-lg font-semibold tabular-nums text-ink">{formatPrice(l.price * l.qty)}</p>
                </div>
              </li>
            ))}
          </ul>

          <aside className="rounded bg-surface p-6 lg:w-[22rem] lg:shrink-0">
            <p className="flex items-baseline justify-between text-sm">
              <T k="pages.bag.subtotal" className="text-ink-soft" />
              <span data-testid="bag-subtotal" className="tabular-nums text-ink">{formatPrice(total)}</span>
            </p>
            <p className="mt-2 flex items-baseline justify-between text-sm">
              <T k="pages.bag.delivery" className="text-ink-soft" />
              <T k="pages.bag.delivery_note" className="text-ink-soft" />
            </p>
            <p className="mt-5 flex items-baseline justify-between border-t border-line pt-5">
              <T k="pages.bag.total" className="text-ink-soft" />
              <span data-testid="bag-total" className="text-3xl font-semibold tabular-nums tracking-tight text-ink">{formatPrice(total)}</span>
            </p>
            <div className="mt-5">
              <div className="h-1.5 overflow-hidden rounded-full bg-ground" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
                <div className="h-full rounded-full bg-accent" style={{ width: `${progress}%` }} />
              </div>
              <p className="mt-2 flex items-start gap-2 text-sm text-ink">
                <Icon name="shipping" size={16} className="mt-0.5 text-ink-soft" />
                {left > 0 ? (
                  <span><T k="pages.bag.free_a" /> <span className="font-semibold tabular-nums">{formatPrice(left)}</span> <T k="pages.bag.free_b" /></span>
                ) : <T k="pages.bag.free_done" />}
              </p>
            </div>
            <p className="mt-4 flex items-start gap-2 text-sm text-ink">
              <Icon name="date" size={16} className="mt-0.5 text-ink-soft" />
              <span><T k="pages.bag.notice_title" />: <span className="font-medium">{formatDate(ready, "long")}</span></span>
            </p>
            <div className="mt-6 flex gap-3">
              <Link to="/shop" className={`flex-1 text-center ${cream} bg-ground`}><T k="pages.bag.continue" /></Link>
              <Link to="/checkout" data-testid="bag-checkout" className={`flex-1 text-center ${brown}`}><T k="pages.bag.checkout" /></Link>
            </div>
            <T k="pages.bag.pay_note" as="p" className="mt-4 text-xs leading-relaxed text-ink-soft" />
          </aside>
        </div>
      )}
    </div>
  );
}

/** An empty cart is a page too: it says so, and puts the best sellers in front of you. */
function Empty() {
  const best = useCollection<Product>("products", { where: { status: "live", tag: "bestseller" }, pageSize: 3 }).items;
  return (
    <>
      <div className="mx-auto mt-10 max-w-[34rem] rounded bg-surface px-6 py-14 text-center">
        <T k="pages.bag.empty" as="p" className="font-display text-2xl text-ink" />
        <T k="pages.bag.empty_line" as="p" className="mx-auto mt-3 max-w-[26rem] text-sm text-ink-soft" />
        <Link to="/shop" className={`mt-6 inline-block ${brown}`}><T k="pages.bag.browse" /></Link>
      </div>
      {best.length > 0 && (
        <section className="mt-20">
          <SectionHead k="home.goods" />
          <Grid max={3} phone={1}>{best.map((p) => <ProductCard key={p.id} product={p} />)}</Grid>
        </section>
      )}
    </>
  );
}
