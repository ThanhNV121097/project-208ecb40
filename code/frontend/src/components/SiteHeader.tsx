import { useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import { T, useContent, useList } from "../editable";
import { useCart } from "../lib/cart";
import { useSession } from "../lib/session";
import type { NavItem } from "../lib/shop";
import CartDrawer from "./CartDrawer";
import Icon from "./Icon";
import LogoMark from "./LogoMark";
import MenuToggle from "./MenuToggle";
import MobileMenu from "./MobileMenu";

const iconButton = "grid h-10 w-10 shrink-0 place-items-center rounded-full";

/**
 * THE HEADER: the mark and the name in the serif at the left, the links in
 * the middle, and search, the account and the cart as three plain icons at
 * the right.
 *
 * It is drawn two ways and they are one component. On the home page it lies
 * ACROSS THE TOP OF THE HERO PHOTOGRAPH (`over`), in cream — the photograph
 * is the top of the page. On every other page it is the same row in the
 * brown ink on white, with a hairline under it. Search opens a bar under the
 * header and sends the words to the shop's own search.
 */
export default function SiteHeader({ over = false }: { over?: boolean }) {
  const name = useContent("site.name");
  const searchLabel = useContent("header.search");
  const accountLabel = useContent("header.account");
  const bagLabel = useContent("header.bag");
  const placeholder = useContent("header.search_placeholder");
  const goLabel = useContent("header.search_go");
  const closeLabel = useContent("header.search_close");
  const links = useList<NavItem>("nav.links");
  const { count } = useCart();
  const session = useSession();
  const navigate = useNavigate();
  const [menu, setMenu] = useState(false);
  const [bag, setBag] = useState(false);
  const [searching, setSearching] = useState(false);
  const [q, setQ] = useState("");

  function search(e: FormEvent) {
    e.preventDefault();
    const text = q.trim();
    navigate(text ? `/shop?q=${encodeURIComponent(text)}` : "/shop");
    setSearching(false);
    setMenu(false);
  }

  return (
    <header className={over ? "absolute inset-x-0 top-0 z-20 text-[var(--on-photo)]" : "relative z-20 border-b border-line text-ink"}>
      <div className="mx-auto flex h-[var(--header-h)] max-w-page items-center gap-8 px-[var(--gutter)]">
        <Link to="/" aria-label={name} className="flex shrink-0 items-center gap-2 font-display text-2xl font-semibold tracking-tight">
          <LogoMark className="h-7 w-7" />
          <T k="site.name" />
        </Link>
        <nav aria-label="Main" className="mx-auto hidden items-center gap-8 text-sm lg:flex">
          {links.map((l, i) => (
            <Link key={l.href} to={l.href} className="underline-offset-4 hover:underline"><T k={`nav.links.${i}.label`} /></Link>
          ))}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-1 lg:ml-0">
          <button type="button" onClick={() => setSearching((o) => !o)} aria-label={searchLabel} aria-expanded={searching} data-testid="open-search" className={iconButton}>
            <Icon name="search" size={20} />
          </button>
          <Link to={session ? "/account" : "/sign-in"} aria-label={accountLabel} data-testid="open-account" className={`${iconButton} hidden lg:grid`}>
            <Icon name="account" size={20} />
          </Link>
          <button type="button" onClick={() => setBag(true)} data-testid="open-bag" aria-label={bagLabel} className={`${iconButton} relative`}>
            <Icon name="cart" size={20} />
            {count > 0 && (
              <span className="absolute right-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-surface px-1 text-[0.625rem] tabular-nums text-ink">{count}</span>
            )}
          </button>
          <MenuToggle open={menu} onToggle={() => setMenu((o) => !o)} className={`lg:hidden ${over ? "text-[var(--on-photo)]! hover:bg-transparent!" : ""}`} />
        </div>
      </div>

      {searching && typeof document !== "undefined" && createPortal(
        <div role="dialog" aria-modal="true" aria-label={searchLabel} className="fixed inset-x-0 bottom-0 top-[var(--header-h)] z-[60] overflow-y-auto border-b border-line bg-ground text-ink lg:bottom-auto lg:shadow-[var(--shadow-md)]">
          <form onSubmit={search} role="search" className="mx-auto flex max-w-page items-center gap-3 px-[var(--gutter)] py-4">
            <Icon name="search" size={20} className="text-ink-soft" />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label={searchLabel} maxLength={80} data-testid="search-input"
              className="min-w-0 flex-1 appearance-none bg-transparent py-2 text-base text-ink outline-none placeholder:text-ink-soft" />
            <button type="submit" className="rounded-[var(--radius-sm)] bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink">{goLabel}</button>
            <button type="button" onClick={() => setSearching(false)} aria-label={closeLabel} className={iconButton}><Icon name="close" size={20} /></button>
          </form>
        </div>,
        document.body,
      )}

      <MobileMenu open={menu} onClose={() => setMenu(false)}>
        <form onSubmit={search} role="search" className="relative mb-8 flex items-center">
          <Icon name="search" size={18} className="pointer-events-none absolute left-4 text-ink-soft" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label={searchLabel} maxLength={80}
            className="min-w-0 flex-1 appearance-none rounded-[var(--radius-sm)] border border-field bg-transparent py-3 pl-11 pr-4 text-base text-ink outline-none placeholder:text-ink-soft focus:border-ink" />
        </form>
        <nav className="flex flex-col gap-5 font-display text-3xl text-ink" aria-label="Main">
          {links.map((l, i) => (
            <Link key={l.href} to={l.href} onClick={() => setMenu(false)}><T k={`nav.links.${i}.label`} /></Link>
          ))}
          <Link to={session ? "/account" : "/sign-in"} onClick={() => setMenu(false)} className="inline-flex items-center gap-2 font-body text-base text-ink-soft">
            <Icon name="account" size={18} /><T k="header.mobile_account" />
          </Link>
        </nav>
      </MobileMenu>

      <CartDrawer open={bag} onClose={() => setBag(false)} checkout="/checkout"
        title={<T k="pages.bag.heading_drawer" />} empty={<T k="pages.bag.empty" />}
        pay={<T k="pages.bag.drawer_pay" />} totalLabel={<T k="pages.bag.total" />} />
    </header>
  );
}
