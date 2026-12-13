import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { T, useContent } from "../editable";
import { usePageMeta } from "../seo";
import { signIn } from "../lib/session";
import { MAX_LENGTH } from "../lib/forms";
import AuthShell from "../components/AuthShell";
import Icon from "../components/Icon";
import { brown } from "../components/ProductCard";

const input = "w-full appearance-none rounded-[var(--radius-sm)] border border-field bg-ground px-4 py-3 text-base text-ink aria-[invalid=true]:border-danger";

/** A customer makes an account to follow their orders; the mock session takes what was typed. */
export default function Register() {
  usePageMeta("pages.register.title", "pages.register.description");
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const messages = {
    name: useContent<string>("pages.register.error_name"),
    email: useContent<string>("pages.register.error_email"),
    password: useContent<string>("pages.register.error_password"),
  };

  function submit(e: FormEvent) {
    e.preventDefault();
    const bad: Record<string, string> = {};
    if (!name.trim()) bad.name = messages.name;
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) bad.email = messages.email;
    if (password.length < 8) bad.password = messages.password;
    setErrors(bad);
    if (Object.keys(bad).length > 0) return;
    signIn(email, name, "customer");
    navigate("/account");
  }

  return (
    <AuthShell image="/images/s-flour.webp" heading={useContent("pages.register.heading")} line={useContent("pages.register.line")}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <label className="flex flex-col gap-2 text-sm">
          <T k="pages.register.name" className="text-ink-soft" />
          <input id="register-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={MAX_LENGTH.name} aria-invalid={Boolean(errors.name)} className={input} />
          {errors.name && <span role="alert" className="text-xs text-danger">{errors.name}</span>}
        </label>
        <label className="flex flex-col gap-2 text-sm">
          <T k="pages.register.email" className="text-ink-soft" />
          <input id="register-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" maxLength={MAX_LENGTH.email} aria-invalid={Boolean(errors.email)} className={input} />
          {errors.email && <span role="alert" className="text-xs text-danger">{errors.email}</span>}
        </label>
        <label className="flex flex-col gap-2 text-sm">
          <T k="pages.register.password" className="text-ink-soft" />
          <input id="register-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" maxLength={72} aria-invalid={Boolean(errors.password)} className={input} />
          <T k="pages.register.password_hint" className="text-xs text-ink-soft" />
          {errors.password && <span role="alert" className="text-xs text-danger">{errors.password}</span>}
        </label>
        <button type="submit" data-testid="register-submit" className={`mt-2 inline-flex w-full items-center justify-center gap-2 py-3.5 text-base ${brown}`}><Icon name="account" size={18} /><T k="pages.register.submit" /></button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-soft">
        <T k="pages.register.have" />{" "}
        <Link to="/sign-in" className="inline-flex items-center gap-1.5 font-medium text-accent underline underline-offset-4"><Icon name="login" size={16} /><T k="pages.register.signin" /></Link>
      </p>
    </AuthShell>
  );
}
