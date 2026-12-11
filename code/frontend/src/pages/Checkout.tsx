import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { T, useContent } from "../editable";
import { usePageMeta } from "../seo";
import { useCollection } from "../data";
import { clearCart, lineKey } from "../lib/cart";
import { belowMinimum, earliestDay, noticeDays, orderTotals, servesZone, type Fulfilment } from "../lib/checkout";
import { formatDate, formatPrice } from "../lib/format";
import { focusFirstInvalid, MAX_LENGTH } from "../lib/forms";
import { hasBank, placeOrder } from "../lib/mock/orders";
import { useSession } from "../lib/session";
import type { Order, Product } from "../lib/shop";
import { useBag, useRules } from "../lib/useBag";
import Icon, { type IconName } from "../components/Icon";
import { brown } from "../components/ProductCard";
import ProductImage from "../components/ProductImage";
import Select from "../components/Select";

const CAKE_SHELVES = ["birthday-cakes", "mousse-cakes", "cheesecakes"];
const input = "w-full appearance-none rounded-[var(--radius-sm)] border border-field bg-ground px-4 py-3 text-base text-ink aria-[invalid=true]:border-danger";

/**
 * CHECKING OUT, in the order a person decides: who it is for, delivery or
 * pick-up, which day and window, how they will pay — each a numbered
 * section on the left, with what is being bought, what it comes to and
 * what happens after beside it on the cream, where it can be read while the
 * form is filled in.
 *
 * The earliest day comes from the cart (a birthday cake asks for two days'
 * notice, bread for one) and from the evening cut-off; the delivery charge
 * and its free threshold from the shop's rules. Nothing is charged here: the
 * customer pays by bank transfer or in cash, and the order is saved as new.
 */
export default function Checkout() {
  usePageMeta("pages.checkout.title", "pages.checkout.description");
  const navigate = useNavigate();
  const session = useSession();
  const { lines } = useBag();
  const rules = useRules();
  const products = useCollection<Product>("products", { pageSize: 100 }).items;
  const existing = useCollection<Order>("orders", { pageSize: 1000 }).items;
  const required = useContent<string>("pages.checkout.required");
  const failedText = useContent<string>("pages.checkout.failed");
  const districtPlaceholder = useContent<string>("pages.checkout.district_placeholder");
  const slotPlaceholder = useContent<string>("pages.checkout.slot_placeholder");

  const [fulfilment, setFulfilment] = useState<Fulfilment>("delivery");
  const [payment, setPayment] = useState<Order["payment"]>("bank_transfer");
  const [name, setName] = useState(session?.name ?? "");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState(session?.email ?? "");
  const [address, setAddress] = useState("");
  const [district, setDistrict] = useState("");
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("");
  const [message, setMessage] = useState("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState("");

  const earliest = earliestDay(new Date(), noticeDays(lines, products), rules.cutoff_hour);
  const when = date || earliest;
  const totals = orderTotals(lines, fulfilment, rules);
  const slots = (fulfilment === "delivery" ? rules.delivery_slots : rules.pickup_slots) ?? [];
  // The first window is chosen until the customer picks another, so a pick-up is one click less.
  const slotValue = slot && slots.includes(slot) ? slot : slots[0] ?? "";
  const cakes = lines.some((l) => CAKE_SHELVES.includes(products.find((p) => p.id === l.id)?.category ?? ""));
  const tooSmall = belowMinimum(totals.subtotal, fulfilment, rules);

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-[34rem] py-20 text-center">
        <T k="pages.checkout.heading" as="h1" className="text-[length:var(--size-h1)] leading-[1.1] text-ink" />
        <div className="mt-8 rounded bg-surface px-6 py-12">
          <T k="pages.checkout.empty" as="p" className="font-display text-2xl text-ink" />
          <Link to="/shop" className={`mt-6 inline-block ${brown}`}><T k="pages.bag.browse" /></Link>
        </div>
      </div>
    );
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const bad: Record<string, string> = {};
    if (!name.trim()) bad.name = required;
    if (!phone.trim()) bad.phone = required;
    if (fulfilment === "delivery") {
      if (!address.trim()) bad.address = required;
      if (!servesZone(district, rules)) bad.district = required;
    }
    if (!slotValue) bad.slot = required;
    if (when < earliest) bad.date = required;
    setErrors(bad);
    if (Object.keys(bad).length > 0 || tooSmall) {
      window.setTimeout(() => focusFirstInvalid(form), 0);
      return;
    }
    setSaving(true);
    setProblem("");
    try {
      const order = await placeOrder({
        name: name.trim(), phone: phone.trim(), email: email.trim(),
        address: fulfilment === "delivery" ? `${address.trim()}, ${district}` : "",
        fulfilment, date: when, slot: slotValue,
        lines: lines.map((l) => ({ id: l.id, name: l.name, variant: l.variant, price: l.price, qty: l.qty })),
        subtotal: totals.subtotal, delivery_fee: totals.fee, total: totals.total,
        payment, cake_message: cakes ? message.trim() : "", note: note.trim(),
      }, existing.map((o) => o.number));
      clearCart();
      navigate(`/order/${order.id}`);
    } catch {
      setProblem(failedText);
      setSaving(false);
    }
  }

  return (
    <div className="py-10">
      <div className="mx-auto max-w-[40rem] text-center">
        <T k="pages.checkout.heading" as="h1" className="text-[length:var(--size-h1)] leading-[1.1] text-ink" />
        <T k="pages.checkout.lead" as="p" className="mx-auto mt-3 max-w-[32rem] text-sm leading-relaxed text-ink-soft" />
      </div>

      <form onSubmit={(e) => void submit(e)} noValidate className="mt-10 flex flex-col gap-10 lg:flex-row lg:items-start lg:gap-14">
        <div className="flex min-w-0 flex-1 flex-col gap-12">
          <Step n={1} k="pages.checkout.s1">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field k="name" error={errors.name}>
                <input id="checkout-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={MAX_LENGTH.name} aria-invalid={Boolean(errors.name)} className={input} />
              </Field>
              <Field k="phone" error={errors.phone}>
                <input id="checkout-phone" value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" autoComplete="tel" maxLength={20} aria-invalid={Boolean(errors.phone)} className={input} />
              </Field>
            </div>
            <Field k="email">
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" autoComplete="email" maxLength={MAX_LENGTH.email} className={input} />
            </Field>
          </Step>

          <Step n={2} k="pages.checkout.s2">
            <div role="radiogroup" className="grid gap-3 sm:grid-cols-2">
              <Choice name="fulfilment" checked={fulfilment === "delivery"} onSelect={() => { setFulfilment("delivery"); setSlot(""); }} icon="shipping" title="pages.checkout.deliver" line="pages.checkout.deliver_line" testid="choose-delivery" />
              <Choice name="fulfilment" checked={fulfilment === "pickup"} onSelect={() => { setFulfilment("pickup"); setSlot(""); }} icon="store" title="pages.checkout.pickup" line="pages.checkout.pickup_line" testid="choose-pickup" />
            </div>
            {fulfilment === "delivery" ? (
              <>
                <Field k="address" error={errors.address}>
                  <input value={address} onChange={(e) => setAddress(e.target.value)} autoComplete="street-address" maxLength={MAX_LENGTH.text} aria-invalid={Boolean(errors.address)} className={input} />
                </Field>
                <Field k="district" error={errors.district} invalid={Boolean(errors.district)}>
                  <Select value={district} onChange={setDistrict} placeholder={districtPlaceholder} aria-label={districtPlaceholder}
                    options={(rules.delivery_zones ?? []).map((z) => ({ value: z, label: z }))} />
                </Field>
                {tooSmall && (
                  <p role="alert" data-invalid="true" className="flex items-start gap-2 rounded bg-surface p-4 text-sm text-ink">
                    <Icon name="alert" size={18} className="mt-0.5 text-danger" />
                    <span><T k="pages.checkout.below_min_a" /> <span className="font-semibold tabular-nums">{formatPrice(rules.min_order)}</span>. <T k="pages.checkout.below_min_b" /></span>
                  </p>
                )}
              </>
            ) : (
              <p className="flex items-start gap-2 text-sm text-ink-soft"><Icon name="address" size={18} className="mt-0.5" /><T k="pages.checkout.pickup_note" /></p>
            )}
          </Step>

          <Step n={3} k="pages.checkout.s3">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field k="date" error={errors.date}>
                <input type="date" value={when} min={earliest} onChange={(e) => setDate(e.target.value)} aria-invalid={Boolean(errors.date)} data-testid="checkout-date" className={input} />
              </Field>
              <Field k="slot" error={errors.slot} invalid={Boolean(errors.slot)}>
                <Select value={slotValue} onChange={setSlot} placeholder={slotPlaceholder} aria-label={slotPlaceholder} options={slots.map((s) => ({ value: s, label: s }))} />
              </Field>
            </div>
            <p className="flex items-start gap-2 text-sm text-ink-soft">
              <Icon name="info" size={16} className="mt-0.5" />
              <span><T k="pages.checkout.date_hint" /> <span className="font-medium text-ink">{formatDate(earliest, "long")}</span></span>
            </p>
            {cakes && (
              <Field k="cake_message" hint="pages.checkout.cake_message_hint">
                <input value={message} onChange={(e) => setMessage(e.target.value)} maxLength={40} className={input} data-testid="cake-message" />
              </Field>
            )}
            <Field k="note">
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={400} className={input} />
            </Field>
          </Step>

          <Step n={4} k="pages.checkout.s4">
            <div role="radiogroup" className="grid gap-3 sm:grid-cols-2">
              <Choice name="payment" checked={payment === "bank_transfer"} onSelect={() => setPayment("bank_transfer")} icon="wallet" title="pages.checkout.transfer" line="pages.checkout.transfer_line" testid="pay-transfer" />
              <Choice name="payment" checked={payment === "cash_on_delivery"} onSelect={() => setPayment("cash_on_delivery")} icon="cash" title="pages.checkout.cod" line={fulfilment === "pickup" ? "pages.checkout.cod_pickup" : "pages.checkout.cod_line"} testid="pay-cod" />
            </div>
            {payment === "bank_transfer" && <BankPanel />}
          </Step>
        </div>

        <aside className="rounded bg-surface p-6 lg:sticky lg:top-6 lg:w-[24rem] lg:shrink-0">
          <T k="pages.checkout.summary" as="h2" className="mb-5 block text-2xl text-ink" />
          <ul className="flex flex-col gap-4">
            {lines.map((l) => (
              <li key={lineKey(l)} className="grid grid-cols-[4rem_1fr_auto] items-center gap-3 text-sm">
                <ProductImage src={l.image} alt={l.name} aspect="1/1" sizes="64px" />
                <span className="min-w-0">
                  <span className="line-clamp-2 break-words font-medium text-ink"><span className="tabular-nums text-ink-soft">{l.qty} ×</span> {l.name}</span>
                  {l.variant && <span className="mt-0.5 block text-xs text-ink-soft">{l.variant}</span>}
                </span>
                <span className="tabular-nums text-ink">{formatPrice(l.price * l.qty)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-6 space-y-2 border-t border-line pt-5 text-sm">
            <div className="flex items-baseline justify-between"><dt className="text-ink-soft"><T k="pages.checkout.subtotal" /></dt><dd className="tabular-nums text-ink">{formatPrice(totals.subtotal)}</dd></div>
            <div className="flex items-baseline justify-between"><dt className="text-ink-soft"><T k="pages.checkout.delivery" /></dt><dd className="tabular-nums text-ink">{totals.fee === 0 ? <T k="pages.checkout.free" /> : formatPrice(totals.fee)}</dd></div>
            <div className="flex items-baseline justify-between border-t border-line pt-4">
              <dt className="text-ink-soft"><T k="pages.checkout.total" /></dt>
              <dd data-testid="checkout-total" className="text-3xl font-semibold tabular-nums tracking-tight text-ink">{formatPrice(totals.total)}</dd>
            </div>
          </dl>
          <ol className="mt-6 flex flex-col gap-3 border-t border-line pt-5 text-sm text-ink">
            <li className="mb-1 text-xs uppercase tracking-wider text-ink-soft"><T k="pages.checkout.next_title" /></li>
            <li className="flex items-center gap-3"><Icon name="chat" size={18} className="text-ink-soft" /><T k="pages.checkout.next_1" /></li>
            <li className="flex items-center gap-3"><Icon name="fresh" size={18} className="text-ink-soft" /><T k="pages.checkout.next_2" /></li>
            <li className="flex items-center gap-3"><Icon name="shipping" size={18} className="text-ink-soft" /><T k="pages.checkout.next_3" /></li>
          </ol>
          {problem && <p role="alert" className="mt-4 text-sm text-danger">{problem}</p>}
          <button type="submit" disabled={saving} data-testid="place-order" className={`mt-6 w-full py-3.5 text-base disabled:opacity-60 ${brown}`}>
            <T k={saving ? "pages.checkout.placing" : "pages.checkout.place"} />
          </button>
          <p className="mt-3 text-xs leading-relaxed text-ink-soft">
            <T k="pages.checkout.terms_a" /> <Link to="/policies/terms" className="underline underline-offset-4"><T k="pages.checkout.terms_b" /></Link>.
          </p>
        </aside>
      </form>
    </div>
  );
}

/** A numbered section of the form: the number is real, these are four steps in order. */
function Step({ n, k, children }: { n: number; k: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="flex items-center gap-3 text-2xl text-ink">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent text-sm font-medium tabular-nums text-accent-ink">{n}</span>
        <T k={k} />
      </h2>
      {children}
    </section>
  );
}

function Field({ k, error, hint, invalid, children }: { k: string; error?: string; hint?: string; invalid?: boolean; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-2 text-sm" data-invalid={invalid ? "true" : undefined}>
      <T k={`pages.checkout.${k}`} className="text-ink-soft" />
      {children}
      {hint && <T k={hint} className="text-xs text-ink-soft" />}
      {error && <span role="alert" className="text-xs text-danger">{error}</span>}
    </label>
  );
}

/** One choice of two, drawn as a card: the real radio is hidden and the card takes its state. */
function Choice({ name, checked, onSelect, icon, title, line, testid }: {
  name: string; checked: boolean; onSelect: () => void; icon: IconName; title: string; line: string; testid: string;
}) {
  return (
    <label data-testid={testid} className="cursor-pointer">
      <input type="radio" name={name} checked={checked} onChange={onSelect} className="peer sr-only" />
      <span className="flex h-full items-start gap-3 rounded border border-field p-4 transition-colors peer-checked:border-accent peer-checked:bg-surface peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-accent">
        <Icon name={icon} size={22} className="mt-0.5 text-accent" />
        <span className="flex flex-col gap-1">
          <T k={title} className="font-medium text-ink" />
          <T k={line} className="text-sm text-ink-soft" />
        </span>
      </span>
    </label>
  );
}

/** The bank's details when the owner has given them; until then, what will happen instead. */
function BankPanel() {
  const rules = useRules();
  return (
    <div className="rounded bg-surface p-5 text-sm">
      {hasBank(rules) ? (
        <dl className="grid gap-2 sm:grid-cols-[auto_1fr] sm:gap-x-6">
          <dt className="text-ink-soft"><T k="pages.checkout.bank" /></dt><dd className="font-medium text-ink">{rules.bank_name}</dd>
          <dt className="text-ink-soft"><T k="pages.checkout.account" /></dt><dd className="font-medium tabular-nums text-ink">{rules.bank_account}</dd>
          <dt className="text-ink-soft"><T k="pages.checkout.holder" /></dt><dd className="font-medium text-ink">{rules.bank_holder}</dd>
          <dt className="text-ink-soft"><T k="pages.checkout.transfer_note" /></dt><dd className="font-medium text-ink">{rules.transfer_note}</dd>
        </dl>
      ) : (
        <p className="flex items-start gap-2 text-ink"><Icon name="info" size={18} className="mt-0.5 text-ink-soft" /><T k="pages.checkout.bank_pending" /></p>
      )}
    </div>
  );
}
