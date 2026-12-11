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

/**
 * HOW TO REACH THE BAKERY, with the ways to do it beside the form: a call and
 * a Zalo chat where the owner has given the numbers, the email and the hours
 * where they exist, the district on a map, and the questions customers ask
 * before they write. A way the owner has not given is not drawn — the page
 * says instead that ordering online works at any hour and that every order
 * is confirmed by message.
 */
export default function Contact() {
  usePageMeta("pages.contact.title", "pages.contact.description");
  const phone = useContent<string>("contact.phone");
  const zalo = useContent<string>("contact.zalo");
  const email = useContent<string>("contact.email");
  const address = useContent<string>("contact.address");
  const hours = useContent<string>("contact.hours");
  const faq = useList<{ q: string; a: string }>("faq.items");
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
            {tel && (
              <li className="flex items-center justify-between gap-4 rounded bg-surface p-5">
                <span className="flex items-center gap-3"><Icon name="phone" size={20} className="text-accent" /><span><T k="pages.contact.phone" className="block text-xs uppercase tracking-wider text-ink-soft" /><span className="font-medium tabular-nums text-ink">{phone}</span></span></span>
                <a href={`tel:${tel}`} className={`inline-flex items-center gap-2 ${brown}`}><Icon name="phone" size={16} /><T k="pages.contact.call_btn" /></a>
              </li>
            )}
            {chat && (
              <li className="flex items-center justify-between gap-4 rounded bg-surface p-5">
                <span className="flex items-center gap-3"><SocialIcon network="zalo" size={20} className="text-accent" /><T k="pages.contact.zalo" className="font-medium text-ink" /></span>
                <a href={`https://zalo.me/${chat}`} target="_blank" rel="noreferrer" className={`inline-flex items-center gap-2 ${white}`}><SocialIcon network="zalo" size={16} /><T k="pages.contact.zalo_btn" /></a>
              </li>
            )}
            {email && (
              <li className="flex items-center gap-3 rounded bg-surface p-5"><Icon name="mail" size={20} className="text-accent" /><span><T k="pages.contact.email" className="block text-xs uppercase tracking-wider text-ink-soft" /><a href={`mailto:${email}`} className="font-medium text-ink underline-offset-4 hover:underline">{email}</a></span></li>
            )}
            {address && (
              <li className="flex items-center gap-3 rounded bg-surface p-5"><Icon name="address" size={20} className="text-accent" /><span><T k="pages.contact.address" className="block text-xs uppercase tracking-wider text-ink-soft" /><span className="font-medium text-ink">{address}</span></span></li>
            )}
            {hours && (
              <li className="flex items-center gap-3 rounded bg-surface p-5"><Icon name="hours" size={20} className="text-accent" /><span><T k="pages.contact.hours" className="block text-xs uppercase tracking-wider text-ink-soft" /><span className="font-medium text-ink">{hours}</span></span></li>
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

      {address && (
        <section className="mt-20">
          <div className="mx-auto mb-8 max-w-[34rem] text-center">
            <T k="pages.contact.visit_title" as="h2" className="text-[length:var(--size-h2)] leading-[1.1] text-ink" />
            <T k="pages.contact.visit_note" as="p" className="mt-3 text-sm text-ink-soft" />
          </div>
          <MapEmbed className="h-96" />
        </section>
      )}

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
    </div>
  );
}
