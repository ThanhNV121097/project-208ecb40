import { useContent } from "../editable";
import SettingsPage from "../components/admin/SettingsPage";
import { fieldsOf } from "../components/admin/fields";
import { saveRecord, useRecord, type Row } from "../data";
import type { Rules } from "../lib/shop";
import { useAdminNav } from "./admin-nav";

/**
 * The rules the cart and the checkout run on — where we deliver, what it
 * costs, when it is free, the evening cut-off, the windows, the bank account
 * and how an order is confirmed — in one record, saved to the shop.
 */
export default function AdminSettings() {
  const nav = useAdminNav();
  const { item } = useRecord<Rules>("shop", "main");
  const specs = fieldsOf("shop");
  const group = (title: string, ...sections: string[]) => ({ title, fields: specs.filter((f) => sections.includes(f.section ?? "")) });
  return (
    <SettingsPage
      key={item ? "loaded" : "loading"}
      title={useContent("pages.admin.settings.title")}
      nav={nav}
      values={item as unknown as Record<string, unknown> | undefined}
      groups={[
        group(useContent("pages.admin.settings.group_delivery"), "Delivery"),
        group(useContent("pages.admin.settings.group_timing"), "Timing"),
        group(useContent("pages.admin.settings.group_payment"), "Payment"),
      ]}
      onSave={(values) => { void saveRecord("shop", { ...(item as unknown as Row), ...values } as Row); }}
    />
  );
}
