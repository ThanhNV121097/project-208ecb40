import { useContent } from "../editable";
import SignInPage from "../components/admin/SignInPage";

/** The way into the bakery's own side, for the owner and the admins. */
export default function AdminSignIn() {
  return (
    <SignInPage
      title={useContent("pages.admin.signin.title")}
      description={useContent("pages.admin.signin.description")}
      note={useContent("pages.admin.signin.note")}
      brand={useContent("site.name")}
      to="/admin"
      roles={[["owner", "Owner"], ["admin", "Admin"]]}
    />
  );
}
