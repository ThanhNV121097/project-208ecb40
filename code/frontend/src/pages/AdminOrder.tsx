import { useParams } from "react-router-dom";
import { useContent } from "../editable";
import RecordPage from "../components/admin/RecordPage";
import AdminNextStep from "../components/AdminNextStep";
import { Panel } from "../components/admin";
import { useRecord } from "../data";
import { formatPrice } from "../lib/format";
import { linesOf, type Order } from "../lib/shop";
import { useAdminNav } from "./admin-nav";

/** One order, open: the next step on top, its lines under it, its fields on the tabs the schema gives them. */
export default function AdminOrder() {
  const { id } = useParams();
  const nav = useAdminNav();
  const { item } = useRecord<Order>("orders", id);
  const lines = item ? linesOf(item) : [];
  return (
    <RecordPage collection="orders" id={id} nav={nav} backTo="/admin/orders" remove={false} title={useContent("pages.admin.orders.title")}>
      {item && (
        <Panel title={item.number}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <ul className="text-sm">
              {lines.map((l) => (
                <li key={`${l.id}-${l.variant ?? ""}`} className="flex gap-6 py-1">
                  <span className="tabular-nums text-ink-soft">{l.qty} ×</span>
                  <span>{l.name}{l.variant ? ` · ${l.variant}` : ""}</span>
                  <span className="ml-auto tabular-nums">{formatPrice(l.price * l.qty)}</span>
                </li>
              ))}
            </ul>
            <AdminNextStep order={item} />
          </div>
        </Panel>
      )}
    </RecordPage>
  );
}
