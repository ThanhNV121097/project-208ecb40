import { useContent } from "../editable";
import type { NavGroup } from "../components/DashboardLayout";

/**
 * The management area's menu, once, for every page of it. A hook rather than
 * a constant so its words come out of content.json like every other word on
 * the site: the owner renames "Orders" in the Studio and every page's menu
 * follows.
 */
export function useAdminNav(): NavGroup[] {
  return [
    { items: [{ to: "/admin", label: useContent("pages.admin.nav.overview") }, { to: "/admin/orders", label: useContent("pages.admin.nav.orders") }] },
    {
      heading: useContent("pages.admin.nav.catalogue"),
      items: [
        { to: "/admin/products", label: useContent("pages.admin.nav.products") },
        { to: "/admin/categories", label: useContent("pages.admin.nav.kinds") },
      ],
    },
    {
      heading: useContent("pages.admin.nav.content"),
      items: [
        { to: "/admin/reviews", label: useContent("pages.admin.nav.reviews") },
        { to: "/admin/team", label: useContent("pages.admin.nav.team") },
      ],
    },
    { items: [{ to: "/admin/settings", label: useContent("pages.admin.nav.settings") }] },
  ];
}
