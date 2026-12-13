import { useContent } from "../editable";
import ListPage from "../components/admin/ListPage";
import { useCollection } from "../data";
import type { Department } from "../lib/shop";
import { useAdminNav } from "./admin-nav";

/**
 * Every product, as a list to search, filter, add to and edit. The columns
 * and the form come from src/data/schema.json: a field added there appears
 * here.
 */
export default function AdminProducts() {
  const nav = useAdminNav();
  const live = useContent("pages.admin.products.live");
  const draft = useContent("pages.admin.products.draft");
  const categories = useCollection<Department>("categories", { pageSize: 50 }).items;
  return (
    <ListPage
      collection="products"
      title={useContent("pages.admin.products.title")}
      nav={nav}
      rowHref={(r) => `/admin/products/${r.id}`}
      searchPlaceholder={useContent("pages.admin.products.search")}
      filters={[
        { key: "status", label: useContent("pages.admin.products.status"), options: [["live", live], ["draft", draft]] },
        { key: "category", label: useContent("pages.admin.nav.kinds"), options: categories.map((c) => [c.id, c.name] as const) },
      ]}
    />
  );
}
