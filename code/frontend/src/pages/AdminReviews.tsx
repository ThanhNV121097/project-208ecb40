import { useContent } from "../editable";
import ListPage from "../components/admin/ListPage";
import { useAdminNav } from "./admin-nav";

/** What customers have written, to add to, correct or remove. */
export default function AdminReviews() {
  const nav = useAdminNav();
  return <ListPage collection="reviews" title={useContent("pages.admin.reviews.title")} nav={nav} />;
}
