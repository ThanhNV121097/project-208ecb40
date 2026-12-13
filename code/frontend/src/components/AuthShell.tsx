import { type ReactNode } from "react";
import { T } from "../editable";
import { Picture } from "../picture";
import Icon from "./Icon";

/**
 * THE DOOR OF A CUSTOMER'S ACCOUNT: a photograph at the left with what an
 * account gives laid straight on it — the three perks as a short list, the
 * overlaid promise card — and the form at the right under a centred serif
 * heading. Below 1024px the photograph is a band above the form.
 */
export default function AuthShell({ image, heading, line, children }: {
  image: string;
  heading: string;
  line: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-6 py-10 lg:min-h-[40rem] lg:grid-cols-2 lg:gap-8">
      <section className="relative flex min-h-[18rem] flex-col justify-end overflow-hidden rounded bg-[var(--photo-deep)] p-6 text-[var(--on-photo)] lg:p-10">
        <Picture src={image} alt="" loading="eager" width={900} height={1100} className="absolute inset-0 h-full w-full object-cover" />
        <span className="absolute inset-0 bg-[linear-gradient(0deg,var(--scrim),transparent_100%)]" />
        <span className="absolute inset-0 bg-[var(--photo-deep)] opacity-25" />
        <ul className="relative flex flex-col gap-3 text-base [text-shadow:0_1px_12px_var(--scrim)]">
          {[1, 2, 3].map((n) => (
            <li key={n} className="flex items-center gap-3">
              <Icon name={n === 1 ? "orders" : n === 2 ? "refresh" : "account"} size={20} />
              <T k={`pages.signin.perk_${n}`} />
            </li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col justify-center px-0 py-6 lg:px-10">
        <div className="mx-auto w-full max-w-[26rem]">
          <h1 className="text-center text-[length:var(--size-h2)] leading-[1.1] text-ink">{heading}</h1>
          <p className="mx-auto mt-3 max-w-[22rem] text-center text-sm leading-relaxed text-ink-soft">{line}</p>
          <div className="mt-8">{children}</div>
        </div>
      </section>
    </div>
  );
}
