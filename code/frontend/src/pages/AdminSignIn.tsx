import { T, useContent } from "../editable";
import { Picture } from "../picture";
import { SignInForm } from "../components/admin/SignInPage";
import Icon from "../components/Icon";
import LogoMark from "../components/LogoMark";

/**
 * THE WAY INTO THE BAKERY'S OWN SIDE, for the owner and the admins: the
 * morning's dough on one side with the three things staff do here, and the
 * sign-in form on the other. Customers have their own door (/sign-in); this
 * one says who it is for.
 */
export default function AdminSignIn() {
  const name = useContent<string>("site.name");
  const title = useContent<string>("pages.admin.signin.title");
  const description = useContent<string>("pages.admin.signin.description");
  const note = useContent<string>("pages.admin.signin.note");
  return (
    <div data-dashboard="true" className="grid min-h-svh bg-ground font-body text-ink lg:grid-cols-2">
      <section className="relative flex min-h-[18rem] flex-col justify-between gap-10 overflow-hidden bg-[var(--photo-deep)] p-8 text-[var(--on-photo)] lg:p-12">
        <Picture src="/images/s-baker-dough.webp" alt="" loading="eager" width={1000} height={1400} className="absolute inset-0 h-full w-full object-cover" />
        <span className="absolute inset-0 bg-[linear-gradient(0deg,var(--scrim),transparent_100%)]" />
        <span className="absolute inset-0 bg-[var(--photo-deep)] opacity-30" />
        <span className="relative flex items-center gap-2 text-lg font-medium"><LogoMark className="h-6 w-6" />{name}</span>
        <div className="relative [text-shadow:0_1px_14px_var(--scrim)]">
          <T k="pages.admin.signin.panel_title" as="p" className="font-display text-3xl font-semibold tracking-tight" />
          <ul className="mt-6 flex flex-col gap-4 text-sm">
            {([["orders", 1], ["inventory", 2], ["settings", 3]] as const).map(([icon, n]) => (
              <li key={n} className="flex items-start gap-3">
                <Icon name={icon} size={18} className="mt-0.5" />
                <T k={`pages.admin.signin.perk_${n}`} />
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">{title}</h1>
          <p className="mt-2 text-sm text-ink-soft">{description}</p>
          <div className="mt-8">
            <SignInForm to="/admin" roles={[["admin", "Admin"]]} note={note} />
          </div>
        </div>
      </section>
    </div>
  );
}
