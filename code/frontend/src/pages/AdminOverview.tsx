import { useContent } from "../editable";
import OverviewPage from "../components/admin/OverviewPage";
import AdminNextStep from "../components/AdminNextStep";
import { Badge, Empty } from "../components/admin";
import { useCollection } from "../data";
import { formatDate, formatPrice } from "../lib/format";
import type { Order } from "../lib/shop";
import { useAdminNav } from "./admin-nav";

const OPEN = ["new", "confirmed", "baking", "out_for_delivery"];

/**
 * The first screen of the bakery's own side: four figures worked out from the
 * orders — what is new, what is to bake, what is on the road, what has come
 * in — each opening the list it counts, and under them the orders waiting
 * for somebody, oldest day first, each with its next step one click away.
 */
export default function AdminOverview() {
  const nav = useAdminNav();
  const orders = useCollection<Order>("orders", { pageSize: 500 }).items;
  const waiting = orders.filter((o) => OPEN.includes(o.status)).sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const count = (...s: string[]) => orders.filter((o) => s.includes(o.status)).length;
  const revenue = orders.filter((o) => o.status === "delivered").reduce((n, o) => n + o.total, 0);
  return (
    <OverviewPage
      title={useContent("pages.admin.overview.title")}
      nav={nav}
      stats={[
        { label: useContent("pages.admin.overview.new"), value: count("new"), icon: "inbox", to: "/admin/orders?status=new", note: useContent("pages.admin.overview.new_note") },
        { label: useContent("pages.admin.overview.bake"), value: count("confirmed", "baking"), icon: "fresh", to: "/admin/orders?status=baking", note: useContent("pages.admin.overview.bake_note") },
        { label: useContent("pages.admin.overview.out"), value: count("out_for_delivery"), icon: "shipping", to: "/admin/orders?status=out_for_delivery", note: useContent("pages.admin.overview.out_note") },
        { label: useContent("pages.admin.overview.revenue"), value: formatPrice(revenue), icon: "cash", note: useContent("pages.admin.overview.revenue_note") },
      ]}
      panels={[{ title: useContent("pages.admin.overview.queue_title"), content: <Queue orders={waiting} /> }]}
    />
  );
}

/** The orders waiting for somebody, each with the one button it needs. */
function Queue({ orders }: { orders: Order[] }) {
  const none = useContent<string>("pages.admin.overview.queue_none");
  const head = {
    order: useContent<string>("pages.admin.overview.col_order"),
    customer: useContent<string>("pages.admin.overview.col_customer"),
    wanted: useContent<string>("pages.admin.overview.col_for"),
    total: useContent<string>("pages.admin.overview.col_total"),
    status: useContent<string>("pages.admin.overview.col_status"),
    next: useContent<string>("pages.admin.overview.col_next"),
  };
  const statusName: Record<string, string> = {
    new: useContent("status.new"), confirmed: useContent("status.confirmed"), baking: useContent("status.baking"),
    out_for_delivery: useContent("status.out_for_delivery"),
  };
  if (orders.length === 0) return <Empty title={none} />;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs text-ink-soft">
            <th scope="col" className="py-2 pr-4 font-medium">{head.order}</th>
            <th scope="col" className="py-2 pr-4 font-medium">{head.customer}</th>
            <th scope="col" className="py-2 pr-4 font-medium">{head.wanted}</th>
            <th scope="col" className="py-2 pr-4 text-right font-medium">{head.total}</th>
            <th scope="col" className="py-2 pr-4 font-medium">{head.status}</th>
            <th scope="col" className="py-2 font-medium">{head.next}</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} data-record={`orders:${o.id}`} className="border-b border-line">
              <td className="py-3 pr-4 font-medium tabular-nums">{o.number}</td>
              <td className="py-3 pr-4">{o.name}</td>
              <td className="py-3 pr-4 tabular-nums">{formatDate(o.date, "medium")}{o.slot ? `, ${o.slot}` : ""}</td>
              <td className="py-3 pr-4 text-right tabular-nums">{formatPrice(o.total)}</td>
              <td className="py-3 pr-4"><Badge tone={o.status === "new" ? "warn" : "neutral"}>{statusName[o.status]}</Badge></td>
              <td className="py-3"><AdminNextStep order={o} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
