import { Link } from "react-router-dom";
import { T, useContent } from "../editable";
import { useCollection } from "../data";
import type { Department } from "../lib/shop";
import Icon from "./Icon";
import LogoMark from "./LogoMark";
import { LegalLine } from "./PolicyPage";
import PhotoCredits from "./PhotoCredits";
import SocialIcon from "./SocialIcon";
import { digits } from "./ContactDock";

const link = "text-ink-soft hover:text-ink";

/**
 * THE FOOTER, on the cream: the mark, the name and one line at the left, the
 * ways to reach the bakery under it, then the shelves, the help links and the
 * four policies. The stock photographs' credits sit at its foot, small: their
 * licences ask for them.
 */
export default function SiteFooter() {
  const departments = useCollection<Department>("categories", { pageSize: 24 }).items;
  const phone = useContent<string>("contact.phone");
  const zalo = useContent<string>("contact.zalo");
  const address = useContent<string>("contact.address");
  const hours = useContent<string>("contact.hours");
  const tel = digits(phone);
  const chat = digits(zalo);
  return (
    <footer className="mt-20 bg-surface text-ink">
      <div className="mx-auto grid max-w-page gap-10 px-[var(--gutter)] py-14 text-sm sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:gap-12">
        <div className="sm:col-span-2 lg:col-span-1">
          <p className="flex items-center gap-2 font-display text-3xl font-semibold tracking-tight">
            <LogoMark className="h-8 w-8" />
            <T k="site.name" />
          </p>
          <T k="footer.line" as="p" className="mt-4 max-w-[38ch] leading-relaxed text-ink-soft" />
          <ul className="mt-5 flex flex-col gap-2.5">
            {address && <li className="flex items-start gap-2.5"><Icon name="address" size={18} className="mt-0.5 text-ink-soft" /><T k="contact.address" /></li>}
            <li data-testid="footer-hours" className="flex items-start gap-2.5"><Icon name="hours" size={18} className="mt-0.5 text-ink-soft" />{hours ? <T k="contact.hours" /> : <T k="footer.hours_waiting" className="text-ink-soft" />}</li>
            <li data-testid="footer-phone">
              {tel ? (
                <a href={`tel:${tel}`} className="flex items-center gap-2.5 hover:underline"><Icon name="phone" size={18} className="text-ink-soft" /><T k="contact.phone" /></a>
              ) : (
                <span className="flex items-center gap-2.5"><Icon name="phone" size={18} className="text-ink-soft" /><T k="footer.phone_waiting" className="text-ink-soft" /></span>
              )}
            </li>
            <li data-testid="footer-zalo">
              {chat ? (
                <a href={`https://zalo.me/${chat}`} target="_blank" rel="noreferrer" className="flex items-center gap-2.5 hover:underline"><SocialIcon network="zalo" size={18} className="text-ink-soft" /><T k="footer.zalo" /></a>
              ) : (
                <span className="flex items-center gap-2.5"><SocialIcon network="zalo" size={18} className="text-ink-soft" /><T k="footer.zalo_waiting" className="text-ink-soft" /></span>
              )}
            </li>
          </ul>
        </div>
        {departments.length > 0 && (
          <nav aria-label="Shop">
            <T k="footer.departments" as="p" className="mb-3 font-medium" />
            <ul className="flex flex-col gap-2">
              {departments.map((d) => (
                <li key={d.id}><Link to={`/shop?category=${d.id}`} className={link}>{d.name}</Link></li>
              ))}
            </ul>
          </nav>
        )}
        <nav aria-label="Help">
          <T k="footer.help" as="p" className="mb-3 font-medium" />
          <ul className="flex flex-col gap-2">
            <li><Link to="/about" className={link}><T k="footer.about" /></Link></li>
            <li><Link to="/contact" className={link}><T k="footer.contact" /></Link></li>
            <li><Link to="/bag" className={link}><T k="footer.bag" /></Link></li>
            <li><Link to="/account" className={link}><T k="footer.account" /></Link></li>
            <li><Link to="/admin" className={link}><T k="footer.admin" /></Link></li>
          </ul>
        </nav>
        <nav aria-label="Policies">
          <T k="footer.policies" as="p" className="mb-3 font-medium" />
          <ul className="flex flex-col gap-2">
            <li><Link to="/policies/delivery" className={link}><T k="footer.delivery" /></Link></li>
            <li><Link to="/policies/returns" className={link}><T k="footer.returns" /></Link></li>
            <li><Link to="/policies/privacy" className={link}><T k="footer.privacy" /></Link></li>
            <li><Link to="/policies/terms" className={link}><T k="footer.terms" /></Link></li>
          </ul>
        </nav>
      </div>
      <div className="mx-auto flex max-w-page flex-col gap-2 px-[var(--gutter)] pb-8">
        <LegalLine />
        <PhotoCredits className="text-xs text-ink-soft" />
      </div>
    </footer>
  );
}
