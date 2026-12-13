import { type ReactNode } from "react";
import { Link } from "react-router-dom";
import { T, useContent, useList } from "../editable";
import { usePageMeta } from "../seo";
import ContactForm from "../components/ContactForm";
import { digits } from "../components/ContactDock";
import Icon from "../components/Icon";
import MapEmbed from "../components/MapEmbed";
import PageBand from "../components/PageBand";
import { brown, white } from "../components/ProductCard";
import SocialIcon from "../components/SocialIcon";
import { useRules } from "../lib/useBag";

/**
 * One way to reach the bakery. With its value it is a solid cream row and,
 * where there is something to press, the button for it. Without one it is a
 * dashed row that says the bakery's number or hours are on their way — never
 * a dead button and never an invented value — and the row turns into the
 * working one the moment the owner types the value in content.json.
 */
function Way({ icon, label, waiting = false, action, testid, children }: {
  icon: ReactNode;
  label: ReactNode;
  waiting?: boolean;
  action?: ReactNode;
  testid: string;
  children: ReactNode;
}) {
  return (
    <li data-testid={testid} data-waiting={waiting || undefined}
      className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded p-5 ${waiting ? "border border-dashed border-field" : "bg-surface"}`}>
      <span className="flex min-w-0 items-center gap-3">
        {icon}
        <span className="min-w-0">
          <span className="block text-xs uppercase tracking-wider text-ink-soft">{label}</span>
          <span className={`block break-words ${waiting ? "text-sm text-ink-soft" : "font-medium text-ink"}`}>{children}</span>
        </span>
      </span>
      {action}
    </li>
  );
}

/**
 * HOW TO REACH THE BAKERY, with the ways to do it beside the form: a call, a
 * Zalo chat and the opening hours are always drawn — as the working button or
 * the hours once the owner has entered them, and as a row that says they are
 * on their way until then — then the email where there is one, the district
 * on a map, and the questions customers ask before they write.
 */
export default function Contact() {
  usePageMeta("pages.contact.title", "pages.contact.description");
  const phone = useContent<string>("contact.phone");
  const zalo = useContent<string>("contact.zalo");
  const email = useContent<string>("contact.email");
  const address = useContent<string>("contact.address");
  const where = useContent<string>("contact.map_query") || address;
  const hours = useContent<string>("contact.hours");
  const faq = useList<{ q: string; a: string }>("faq.items");
  const rules = useRules();
  const tel = digits(phone);
  const chat = digits(zalo);
  return (
    <div className="pb-6">
      <PageBand
        image="/images/s-croissants-tray.webp"
        title={<h1 data-testid="contact-heading" className="text-[length:var(--size-h1)] leading-[1.1]"><T k="contact.heading" /></h1>}
        line={<T k="pages.contact.lead" />}
      />

      <section className="mt-16 grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-14">
        <div className="flex flex-col gap-5">
          <T k="pages.contact.ways_title" as="h2" className="text-[length:var(--size-h2)] leading-[1.1] text-ink" />
          <ul className="flex flex-col gap-3">
            <Way testid="way-phone" waiting={!tel}
              icon={<Icon name="phone" size={20} className="text-accent" />}
              label={<T k="pages.contact.phone" />}
              action={tel ? <a href={`tel:${tel}`} data-testid="call-button" className={`inline-flex items-center gap-2 ${brown}`}><Icon name="phone" size={16} /><T k="pages.contact.call_btn" /></a> : undefined}>
              {tel ? <T k="contact.phone" className="tabular-nums" /> : <T k="pages.contact.phone_waiting" />}
            </Way>
            <Way testid="way-zalo" waiting={!chat}
              icon={<SocialIcon network="zalo" size={28} className="text-accent" />}
              label={<T k="pages.contact.zalo" />}
              action={chat ? <a href={`https://zalo.me/${chat}`} target="_blank" rel="noreferrer" data-testid="zalo-button" className={`inline-flex items-center gap-2 ${white}`}><SocialIcon network="zalo" size={16} /><T k="pages.contact.zalo_btn" /></a> : undefined}>
              {chat ? <T k="contact.zalo" className="tabular-nums" /> : <T k="pages.contact.zalo_waiting" />}
            </Way>
            <Way testid="way-hours" waiting={!hours}
              icon={<Icon name="hours" size={20} className="text-accent" />}
              label={<T k="pages.contact.hours" />}>
              {hours ? <T k="contact.hours" /> : (
                <>
                  <T k="pages.contact.hours_waiting" />
                  {rules.pickup_slots && (
                    <span className="mt-1 block"><T k="pages.contact.pickup_hours" />: <span className="tabular-nums">{rules.pickup_slots}</span></span>
                  )}
                </>
              )}
            </Way>
            {email && (
              <Way testid="way-email" icon={<Icon name="mail" size={20} className="text-accent" />} label={<T k="pages.contact.email" />}>
                <a href={`mailto:${email}`} className="underline-offset-4 hover:underline">{email}</a>
              </Way>
            )}
            {address && (
              <Way testid="way-address" icon={<Icon name="address" size={20} className="text-accent" />} label={<T k="pages.contact.address" />}>
                <T k="contact.address" />
              </Way>
            )}
            <li className="flex items-start gap-3 rounded border border-line p-5 text-sm text-ink-soft">
              <Icon name="info" size={20} className="mt-0.5 text-accent" /><T k="pages.contact.bake_note" />
            </li>
            <li className="flex flex-wrap gap-3 pt-1">
              <Link to="/shop" className={`inline-flex items-center gap-2 ${brown}`}><Icon name="cart" size={16} /><T k="pages.contact.order_btn" /></Link>
              <Link to="/policies/delivery" className={`inline-flex items-center gap-2 ${white}`}><Icon name="shipping" size={16} /><T k="footer.delivery" /></Link>
            </li>
          </ul>
        </div>
        <div>
          <T k="pages.contact.form_title" as="h2" className="mb-6 block text-[length:var(--size-h2)] leading-[1.1] text-ink" />
          <ContactForm className="min-w-0" />
        </div>
      </section>

      {faq.length > 0 && (
        <section className="mt-24">
          <div className="mx-auto mb-10 max-w-[34rem] text-center">
            <T k="pages.contact.faq_title" as="h2" className="text-[length:var(--size-h2)] leading-[1.1] text-ink" />
            <T k="pages.contact.faq_line" as="p" className="mt-3 text-sm text-ink-soft" />
          </div>
          <div className="mx-auto max-w-[44rem] divide-y divide-line border-y border-line">
            {faq.map((f, i) => (
              <details key={f.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg text-ink">
                  <T k={`faq.items.${i}.q`} />
                  <Icon name="expand" size={18} className="shrink-0 text-ink-soft transition-transform group-open:rotate-180" />
                </summary>
                <T k={`faq.items.${i}.a`} as="p" className="mt-3 max-w-[60ch] leading-relaxed text-ink-soft" />
              </details>
            ))}
          </div>
        </section>
      )}

      {address && (
        <section className="mt-24">
          <div className="mx-auto mb-8 max-w-[34rem] text-center">
            <T k="pages.contact.visit_title" as="h2" className="text-[length:var(--size-h2)] leading-[1.1] text-ink" />
            <T k="pages.contact.visit_note" as="p" className="mt-4 text-sm text-ink-soft" />
          </div>
          <div className="overflow-hidden rounded bg-surface">
            {/* The pin and the address sit under the map: they are what a visitor
                sees while it loads, and where it cannot be drawn at all. */}
            <div className="relative">
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-ink">
                <Icon name="address" size={32} className="text-accent" />
                <T k="contact.address" className="min-w-0 break-words font-medium" />
              </div>
              <MapEmbed loading="eager" zoom={14} query={where} className="relative h-96" />
            </div>
            <div className="flex justify-end p-5">
              <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(where.trim())}`} target="_blank" rel="noreferrer"
                data-testid="directions-button" className={`inline-flex items-center gap-2 ${brown}`}>
                <Icon name="directions" size={16} /><T k="pages.contact.directions" />
              </a>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
