import { Link, Navigate, useNavigate } from "react-router-dom";
import { T } from "../editable";
import { useCollection } from "../data";
import { usePageMeta } from "../seo";
import { addToCart } from "../lib/cart";
import { formatDate, formatPrice } from "../lib/format";
import { signOut, useSession } from "../lib/session";
import { linesOf, type Order } from "../lib/shop";
import Icon from "../components/Icon";
import { brown, cream } from "../components/ProductCard";
import StatusSteps from "../components/StatusSteps";

const DONE = ["delivered", "cancelled"];

/**
 * A CUSTOMER'S OWN PAGE: who is signed in, the orders in the oven or on the
 * road — each with its five steps as one line and where it is now — and
 * under them the past orders as rows, each with the way to order the same
 * again. Orders are found by the email the customer signed in with.
 */
export default function Account() {
  usePageMeta("pages.account.title", "pages.account.description");
  const navigate = useNavigate();
  const session = useSession();
  const { items } = useCollection<Order>("orders", { where: { email: session?.email ?? "nobody" }, sort: "-created_at", pageSize: 100 });
  if (!session) return <Navigate to="/sign-in?next=/account" replace />;
  const current = items.filter((o) => !DONE.includes(o.status));
  const past = items.filter((o) => DONE.includes(o.status));
  const again = (o: Order) => {
    linesOf(o).forEach((l) => addToCart({ id: l.id, name: l.name, price: l.price, variant: l.variant }, l.qty));
    navigate("/bag");
  };
  return (
    <div className="py-10">
      <div className="mx-auto max-w-[40rem] text-center">
        <h1 className="text-[length:var(--size-h1)] leading-[1.1] text-ink"><T k="pages.account.hello" /> <span data-testid="account-name">{session.name}</span></h1>
        <T k="pages.account.line" as="p" className="mx-auto mt-3 max-w-[28rem] text-sm leading-relaxed text-ink-soft" />
        <p className="mt-4 flex items-center justify-center gap-3 text-sm text-ink-soft">
          <span><T k="pages.account.details" /> {session.email}</span>
          <button type="button" onClick={() => { signOut(); navigate("/"); }} data-testid="signout" className="inline-flex items-center gap-1.5 text-ink underline underline-offset-4">
            <Icon name="logout" size={16} /><T k="pages.account.signout" />
          </button>
        </p>
      </div>

      {items.length === 0 ? (
        <div className="mx-auto mt-10 max-w-[34rem] rounded bg-surface px-6 py-14 text-center">
          <T k="pages.account.empty" as="p" className="font-display text-2xl text-ink" />
          <T k="pages.account.empty_line" as="p" className="mx-auto mt-3 max-w-[26rem] text-sm text-ink-soft" />
          <Link to="/shop" className={`mt-6 inline-block ${brown}`}><T k="pages.account.browse" /></Link>
        </div>
      ) : (
        <>
          <section className="mt-12">
            <T k="pages.account.in_progress" as="h2" className="mb-5 text-2xl text-ink" />
            {current.length === 0 ? <T k="pages.account.none_current" as="p" className="text-ink-soft" /> : (
              <ul className="grid gap-5 lg:grid-cols-2">
                {current.map((o) => (
                  <li key={o.id} data-record={`orders:${o.id}`} data-testid={`order-${o.id}`} className="flex flex-col gap-5 rounded bg-surface p-6">
                    <p className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-lg font-semibold tabular-nums text-ink">{o.number}</span>
                      <span className="text-xl font-semibold tabular-nums text-ink">{formatPrice(o.total)}</span>
                    </p>
                    <p className="text-sm text-ink-soft">{(o.items ?? []).join(" · ")}</p>
                    <p className="flex items-center gap-2 text-sm text-ink"><Icon name="date" size={16} className="text-ink-soft" /><T k="pages.account.col_for" /> {formatDate(o.date, "medium")}</p>
                    <StatusSteps status={o.status} fulfilment={o.fulfilment} />
                    <div className="mt-auto flex gap-3">
                      <Link to={`/order/${o.id}`} className={`flex-1 text-center ${brown}`}><T k="pages.account.view" /></Link>
                      <button type="button" onClick={() => again(o)} className={`flex-1 border border-[var(--accent)] bg-ground ${cream}`}><T k="pages.account.again" /></button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {past.length > 0 && (
            <section className="mt-14">
              <T k="pages.account.past" as="h2" className="mb-5 text-2xl text-ink" />
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-xs uppercase tracking-wider text-ink-soft">
                    <th scope="col" className="py-3 pr-4 font-normal"><T k="pages.account.col_order" /></th>
                    <th scope="col" className="hidden py-3 pr-4 font-normal sm:table-cell"><T k="pages.account.col_for" /></th>
                    <th scope="col" className="py-3 pr-4 text-right font-normal"><T k="pages.account.col_total" /></th>
                    <th scope="col" className="py-3 pr-4 font-normal"><T k="pages.account.col_status" /></th>
                    <th scope="col" className="py-3 text-right font-normal"><span className="sr-only"><T k="pages.account.view" /></span></th>
                  </tr>
                </thead>
                <tbody>
                  {past.map((o) => (
                    <tr key={o.id} data-record={`orders:${o.id}`} className="border-b border-line">
                      <td className="py-4 pr-4 font-medium tabular-nums text-ink">{o.number}</td>
                      <td className="hidden py-4 pr-4 tabular-nums text-ink-soft sm:table-cell">{formatDate(o.date, "medium")}</td>
                      <td className="py-4 pr-4 text-right tabular-nums text-ink">{formatPrice(o.total)}</td>
                      <td className="py-4 pr-4"><T k={`status.${o.status}`} className="rounded-full bg-surface px-2.5 py-1 text-xs text-ink" /></td>
                      <td className="py-4 text-right">
                        <span className="inline-flex items-center gap-4">
                          <Link to={`/order/${o.id}`} className="text-ink underline underline-offset-4"><T k="pages.account.view" /></Link>
                          {o.status === "delivered" && <button type="button" onClick={() => again(o)} className="text-accent underline underline-offset-4"><T k="pages.account.again" /></button>}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
        </>
      )}
    </div>
  );
}
