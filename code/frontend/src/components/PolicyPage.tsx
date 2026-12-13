import { type ReactNode } from "react";
import { T, useContent, useList } from "../editable";
import { formatDate } from "../lib/format";
import { usePageMeta } from "../seo";
import PageBand from "./PageBand";

/**
 * A policy page — returns and refunds, delivery, privacy, terms — read from
 * content.json's `policies.<name>`: a title, a date, a picture for the band
 * it opens on, and the sections in order.
 *
 *   "policies": { "returns": { "title": "Returns and refunds",
 *     "description": "One sentence for search results.",
 *     "updated": "2026-12-01", "image": "/images/….webp",
 *     "sections": [{ "heading": "Changed your mind?", "body": "…" }] } }
 *
 * `updated` is an ISO date, printed through formatDate after the words in
 * `policies.updated_label`, so a policy's date reads like every other date on
 * the site.
 *
 * It opens on a photograph with the title over it, then the sections two to a
 * row, each under its serif heading, with `children` (a panel of the shop's
 * live numbers, say) under them. Every heading and paragraph is editable in
 * the Studio.
 */
export default function PolicyPage({ name, className = "", children }: { name: string; className?: string; children?: ReactNode }) {
  const base = `policies.${name}`;
  usePageMeta(`${base}.title`, `${base}.description`);
  const sections = useList<{ heading?: string; body?: string }>(`${base}.sections`);
  const updated = useContent<string | undefined>(`${base}.updated`);
  const label = useContent<string | undefined>("policies.updated_label");
  const when = formatDate(updated);
  const image = useContent<string | undefined>(`${base}.image`);
  return (
    <article className={`pb-6 ${className}`} data-policy={name}>
      <PageBand
        image={image}
        title={<T k={`${base}.title`} as="h1" className="text-[length:var(--size-h1)] leading-[1.1]" />}
        line={when ? <>{label && <><T k="policies.updated_label" />{" "}</>}<time dateTime={updated}>{when}</time></> : undefined}
      />
      <div className="mx-auto mt-14 grid max-w-[60rem] gap-x-16 gap-y-10 md:grid-cols-2">
        {sections.map((s, i) => (
          <section key={i}>
            {s.heading && <T k={`${base}.sections.${i}.heading`} as="h2" className="text-2xl text-ink" />}
            {s.body && <T k={`${base}.sections.${i}.body`} as="p" className="mt-3 max-w-[62ch] whitespace-pre-line leading-relaxed text-ink" />}
          </section>
        ))}
      </div>
      {children}
    </article>
  );
}

/**
 * The business's registered name and registration number, for the footer:
 * "Cỏ May Flowers Co., Ltd · Business registration no. 0318 456 789". From
 * content.json's `legal` ({ name, registration, registration_label }); nothing
 * shows while both are empty. A number the owner never gave is invented and
 * marked in "_invented", like every other claim about the business.
 */
export function LegalLine({ className = "" }: { className?: string }) {
  const name = useContent<string | undefined>("legal.name");
  const number = useContent<string | undefined>("legal.registration");
  const label = useContent<string | undefined>("legal.registration_label");
  if (!name && !number) return null;
  return (
    <p className={`text-xs leading-relaxed text-ink-soft ${className}`} data-legal>
      {name && <T k="legal.name" />}
      {name && number && " · "}
      {number && (
        <>
          {label ? <T k="legal.registration_label" /> : "Business registration no."} <T k="legal.registration" />
        </>
      )}
    </p>
  );
}
