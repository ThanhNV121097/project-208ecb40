import { useContent } from "../editable";
import ListPage from "../components/admin/ListPage";
import { columnsFromFields, fieldsOf } from "../components/admin/fields";
import AdminNextStep from "../components/AdminNextStep";
import type { Order } from "../lib/shop";
import { useAdminNav } from "./admin-nav";

const SHOWN = ["number", "status", "name", "date", "total", "payment"];

/**
 * Every order that has come in, newest first, with the one button each needs
 * — confirm it, start baking it, send it out, mark it delivered. Orders are
 * made by customers at the checkout, so nothing is added here.
 */
export default function AdminOrders() {
  const nav = useAdminNav();
  const columns = [
    ...columnsFromFields(fieldsOf("orders").filter((f) => SHOWN.includes(f.key)), 8),
    { key: "next", label: useContent<string>("pages.admin.orders.col_next"), render: (r: unknown) => <AdminNextStep order={r as Order} /> },
  ];
  return (
    <ListPage
      collection="orders"
      title={useContent("pages.admin.orders.title")}
      nav={nav}
      add={false}
      remove={false}
      columns={columns}
      rowHref={(r) => `/admin/orders/${r.id}`}
      searchPlaceholder={useContent("pages.admin.orders.search")}
      filters={[
        { key: "status", label: useContent("pages.admin.orders.status"), options: [["new", useContent("status.new")], ["confirmed", useContent("status.confirmed")], ["baking", useContent("status.baking")], ["out_for_delivery", useContent("status.out_for_delivery")], ["delivered", useContent("status.delivered")], ["cancelled", useContent("status.cancelled")]] },
        { key: "payment", label: useContent("pages.admin.orders.payment"), options: [["bank_transfer", useContent("pages.admin.orders.pay_transfer")], ["cash_on_delivery", useContent("pages.admin.orders.pay_cod")]] },
      ]}
    />
  );
}
