import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { T, useContent } from "../editable";
import { usePageMeta } from "../seo";
import { signIn } from "../lib/session";
import { MAX_LENGTH } from "../lib/forms";
import AuthShell from "../components/AuthShell";
import Icon from "../components/Icon";
import { brown } from "../components/ProductCard";

const input = "w-full appearance-none rounded-[var(--radius-sm)] border border-field bg-ground px-4 py-3 text-base text-ink aria-[invalid=true]:border-danger";

/** A customer signs in with the address they ordered with; the mock session takes any. */
export default function SignIn() {
  usePageMeta("pages.signin.title", "pages.signin.description");
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const problem = useContent<string>("pages.signin.error_email");

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError(problem);
      return;
    }
    signIn(email, undefined, "customer");
    navigate(params.get("next") || "/account");
  }

  return (
    <AuthShell image="/images/m-tiramisu.webp" heading={useContent("pages.signin.heading")} line={useContent("pages.signin.line")}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <label className="flex flex-col gap-2 text-sm">
          <T k="pages.signin.email" className="text-ink-soft" />
          <input id="signin-email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} autoComplete="username" maxLength={MAX_LENGTH.email} aria-invalid={Boolean(error)} className={input} />
          {error && <span role="alert" className="text-xs text-danger">{error}</span>}
        </label>
        <label className="flex flex-col gap-2 text-sm">
          <T k="pages.signin.password" className="text-ink-soft" />
          <input id="signin-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" maxLength={72} className={input} />
        </label>
        <button type="submit" data-testid="signin-submit" className={`mt-2 inline-flex w-full items-center justify-center gap-2 py-3.5 text-base ${brown}`}><Icon name="login" size={18} /><T k="pages.signin.submit" /></button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-soft">
        <T k="pages.signin.no_account" />{" "}
        <Link to="/register" data-testid="to-register" className="font-medium text-accent underline underline-offset-4"><T k="pages.signin.create" /></Link>
      </p>
      <p className="mt-3 text-center text-sm">
        <Link to="/admin/sign-in" className="text-ink-soft underline-offset-4 hover:underline"><T k="pages.signin.staff" /></Link>
      </p>
    </AuthShell>
  );
}
