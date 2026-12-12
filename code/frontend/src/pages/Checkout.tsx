import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { T, useContent } from "../editable";
import { usePageMeta } from "../seo";
import { useCollection } from "../data";
import { clearCart, lineKey, type CartLine } from "../lib/cart";
import { belowMinimum, earliestDay, noticeDays, orderTotals, validateOrder, type Fulfilment, type Totals } from "../lib/checkout";
import { formatDate, formatPrice } from "../lib/format";
import { focusFirstInvalid, MAX_LENGTH } from "../lib/forms";
import { hasBank, placeOrder } from "../lib/mock/orders";
import { useSession } from "../lib/session";
import { commaList, type Order, type Product, type Rules } from "../lib/shop";
import { useBag, useRules } from "../lib/useBag";
import BestSellers from "../components/BestSellers";
import Icon, { type IconName } from "../components/Icon";
import { brown } from "../components/ProductCard";
import ProductImage from "../components/ProductImage";
import Select from "../components/Select";

const CAKE_SHELVES = ["birthday-cakes", "mousse-cakes", "cheesecakes"];
const input = "w-full appearance-none rounded-[var(--radius-sm)] border border-field bg-ground px-4 py-3 text-base text-ink aria-[invalid=true]:border-danger";

interface Values {
  fulfilment: Fulfilment;
  payment: Order["payment"];
  name: string; phone: string; email: string;
  address: string; district: string;
  date: string; slot: string;
  message: string; note: string;
}
type Errors = Record<string, string>;
type Set = <K extends keyof Values>(key: K, value: Values[K]) => void;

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
  const [v, setV] = useState<Values>(() => ({
    fulfilment: "delivery", payment: "bank_transfer", name: session?.name ?? "", phone: "", email: session?.email ?? "",
    address: "", district: "", date: "", slot: "", message: "", note: "",
  }));
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState("");
  const set: Set = (key, value) => setV((cur) => ({ ...cur, [key]: value }));

  const earliest = earliestDay(new Date(), noticeDays(lines, products), rules.cutoff_hour);
  const when = v.date || earliest;
  const totals = orderTotals(lines, v.fulfilment, rules);
  const slots = commaList(v.fulfilment === "delivery" ? rules.delivery_slots : rules.pickup_slots);
  // The first window is chosen until the customer picks another, so a pick-up is one click less.
  const slot = slots.includes(v.slot) ? v.slot : slots[0] ?? "";
  const cakes = lines.some((l) => CAKE_SHELVES.includes(products.find((p) => p.id === l.id)?.category ?? ""));
  const tooSmall = belowMinimum(totals.subtotal, v.fulfilment, rules);

  if (lines.length === 0) return <EmptyCheckout />;

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const bad = validateOrder({ ...v, slot, when, earliest }, rules, required);
    setErrors(bad);
    if (Object.keys(bad).length > 0 || tooSmall) {
      window.setTimeout(() => focusFirstInvalid(form), 0);
      return;
    }
    setSaving(true);
    setProblem("");
    try {
      const order = await placeOrder({
        name: v.name.trim(), phone: v.phone.trim(), email: v.email.trim(),
        address: v.fulfilment === "delivery" ? `${v.address.trim()}, ${v.district}` : "",
        fulfilment: v.fulfilment, date: when, slot,
        lines: lines.map((l) => ({ id: l.id, name: l.name, variant: l.variant, price: l.price, qty: l.qty })),
        subtotal: totals.subtotal, delivery_fee: totals.fee, total: totals.total,
        payment: v.payment, cake_message: cakes ? v.message.trim() : "", note: v.note.trim(),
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
        <T k="pages.checkout.lead" as="p" className="mx-auto mt-5 max-w-[32rem] text-sm leading-relaxed text-ink-soft" />
      </div>
      <form onSubmit={(e) => void submit(e)} noValidate className="mt-10 flex flex-col gap-10 lg:flex-row lg:items-start lg:gap-14">
        <div className="flex min-w-0 flex-1 flex-col gap-12">
          <DetailsStep v={v} set={set} errors={errors} />
          <DeliveryStep v={v} set={set} errors={errors} rules={rules} tooSmall={tooSmall} />
          <WhenStep v={v} set={set} errors={errors} when={when} earliest={earliest} slot={slot} slots={slots} cakes={cakes} />
          <PayStep v={v} set={set} rules={rules} />
        </div>
        <Summary lines={lines} totals={totals} saving={saving} problem={problem} />
      </form>
    </div>
  );
}

function EmptyCheckout() {
  return (
    <div className="py-16">
      <T k="pages.checkout.heading" as="h1" className="block text-center text-[length:var(--size-h1)] leading-[1.1] text-ink" />
      <div className="mx-auto mt-8 max-w-[34rem] rounded bg-surface px-6 py-12 text-center">
        <T k="pages.checkout.empty" as="p" className="font-display text-2xl text-ink" />
        <Link to="/shop" className={`mt-6 inline-block ${brown}`}><T k="pages.bag.browse" /></Link>
      </div>
      <div className="text-left"><BestSellers /></div>
    </div>
  );
}

type StepProps = { v: Values; set: Set; errors: Errors };

function DetailsStep({ v, set, errors }: StepProps) {
  return (
    <Step n={1} k="pages.checkout.s1">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field k="name" error={errors.name}>
          <input id="checkout-name" value={v.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" maxLength={MAX_LENGTH.name} aria-invalid={Boolean(errors.name)} className={input} />
        </Field>
        <Field k="phone" error={errors.phone}>
          <input id="checkout-phone" value={v.phone} onChange={(e) => set("phone", e.target.value)} type="tel" autoComplete="tel" maxLength={20} aria-invalid={Boolean(errors.phone)} className={input} />
        </Field>
      </div>
      <Field k="email">
        <input value={v.email} onChange={(e) => set("email", e.target.value)} type="email" autoComplete="email" maxLength={MAX_LENGTH.email} className={input} />
      </Field>
    </Step>
  );
}

function DeliveryStep({ v, set, errors, rules, tooSmall }: StepProps & { rules: Rules; tooSmall: boolean }) {
  const districtPlaceholder = useContent<string>("pages.checkout.district_placeholder");
  return (
    <Step n={2} k="pages.checkout.s2">
      <div role="radiogroup" className="grid gap-3 sm:grid-cols-2">
        <Choice name="fulfilment" checked={v.fulfilment === "delivery"} onSelect={() => set("fulfilment", "delivery")} icon="shipping" titleKey="pages.checkout.deliver" lineKey="pages.checkout.deliver_line" testid="choose-delivery" />
        <Choice name="fulfilment" checked={v.fulfilment === "pickup"} onSelect={() => set("fulfilment", "pickup")} icon="store" titleKey="pages.checkout.pickup" lineKey="pages.checkout.pickup_line" testid="choose-pickup" />
      </div>
      {v.fulfilment === "delivery" ? (
        <>
          <Field k="address" error={errors.address}>
            <input value={v.address} onChange={(e) => set("address", e.target.value)} autoComplete="street-address" maxLength={MAX_LENGTH.text} aria-invalid={Boolean(errors.address)} className={input} />
          </Field>
          <Field k="district" error={errors.district} invalid={Boolean(errors.district)}>
            <Select value={v.district} onChange={(d) => set("district", d)} placeholder={districtPlaceholder} aria-label={districtPlaceholder}
              options={commaList(rules.delivery_zones).map((z) => ({ value: z, label: z }))} />
          </Field>
          {tooSmall && <TooSmall min={rules.min_order} />}
        </>
      ) : (
        <p className="flex items-start gap-2 text-sm text-ink-soft"><Icon name="address" size={18} className="mt-0.5" /><T k="pages.checkout.pickup_note" /></p>
      )}
    </Step>
  );
}

function TooSmall({ min }: { min: number }) {
  return (
    <p role="alert" data-invalid="true" className="flex items-start gap-2 rounded bg-surface p-4 text-sm text-ink">
      <Icon name="alert" size={18} className="mt-0.5 text-danger" />
      <span><T k="pages.checkout.below_min_a" /> <span className="font-semibold tabular-nums">{formatPrice(min)}</span>. <T k="pages.checkout.below_min_b" /></span>
    </p>
  );
}

function WhenStep({ v, set, errors, when, earliest, slot, slots, cakes }: StepProps & { when: string; earliest: string; slot: string; slots: string[]; cakes: boolean }) {
  const slotPlaceholder = useContent<string>("pages.checkout.slot_placeholder");
  return (
    <Step n={3} k="pages.checkout.s3">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field k="date" error={errors.date}>
          <input type="date" value={when} min={earliest} onChange={(e) => set("date", e.target.value)} aria-invalid={Boolean(errors.date)} data-testid="checkout-date" className={input} />
        </Field>
        <Field k="slot" error={errors.slot} invalid={Boolean(errors.slot)}>
          <Select value={slot} onChange={(s) => set("slot", s)} placeholder={slotPlaceholder} aria-label={slotPlaceholder} options={slots.map((s) => ({ value: s, label: s }))} />
        </Field>
      </div>
      <p className="flex items-start gap-2 text-sm text-ink-soft">
        <Icon name="info" size={16} className="mt-0.5" />
        <span><T k="pages.checkout.date_hint" /> <span className="font-medium text-ink">{formatDate(earliest, "long")}</span></span>
      </p>
      {cakes && (
        <Field k="cake_message" hint="pages.checkout.cake_message_hint">
          <input value={v.message} onChange={(e) => set("message", e.target.value)} maxLength={40} className={input} data-testid="cake-message" />
        </Field>
      )}
      <Field k="note">
        <textarea value={v.note} onChange={(e) => set("note", e.target.value)} rows={3} maxLength={400} className={input} />
      </Field>
    </Step>
  );
}

function PayStep({ v, set, rules }: { v: Values; set: Set; rules: Rules }) {
  const cashLine = v.fulfilment === "pickup" ? "pages.checkout.cod_pickup" : "pages.checkout.cod_line";
  return (
    <Step n={4} k="pages.checkout.s4">
      <div role="radiogroup" className="grid gap-3 sm:grid-cols-2">
        <Choice name="payment" checked={v.payment === "bank_transfer"} onSelect={() => set("payment", "bank_transfer")} icon="wallet" titleKey="pages.checkout.transfer" lineKey="pages.checkout.transfer_line" testid="pay-transfer" />
        <Choice name="payment" checked={v.payment === "cash_on_delivery"} onSelect={() => set("payment", "cash_on_delivery")} icon="cash" titleKey="pages.checkout.cod" lineKey={cashLine} testid="pay-cod" />
      </div>
      {v.payment === "bank_transfer" && <BankPanel rules={rules} />}
    </Step>
  );
}

/** What is being bought, what it comes to, and what happens after Place order is pressed. */
function Summary({ lines, totals, saving, problem }: { lines: CartLine[]; totals: Totals; saving: boolean; problem: string }) {
  return (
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
function Choice({ name, checked, onSelect, icon, titleKey, lineKey, testid }: {
  name: string; checked: boolean; onSelect: () => void; icon: IconName; titleKey: string; lineKey: string; testid: string;
}) {
  return (
    <label data-testid={testid} className="cursor-pointer">
      <input type="radio" name={name} checked={checked} onChange={onSelect} className="peer sr-only" />
      <span className="flex h-full items-start gap-3 rounded border border-field p-4 transition-colors peer-checked:border-accent peer-checked:bg-surface peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-accent">
        <Icon name={icon} size={22} className="mt-0.5 text-accent" />
        <span className="flex flex-col gap-1">
          <T k={titleKey} className="font-medium text-ink" />
          <T k={lineKey} className="text-sm text-ink-soft" />
        </span>
      </span>
    </label>
  );
}

/** The bank's details when the owner has given them; until then, what will happen instead. */
function BankPanel({ rules }: { rules: Rules }) {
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
