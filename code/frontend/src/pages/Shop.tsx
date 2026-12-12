import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { T, useContent } from "../editable";
import { usePageMeta } from "../seo";
import { useCollection } from "../data";
import { useTableQuery } from "../lib/table";
import { MAX_LENGTH } from "../lib/forms";
import type { Department, Product } from "../lib/shop";
import FilterRail from "../components/FilterRail";
import Grid from "../components/Grid";
import Icon from "../components/Icon";
import ProductCard, { brown, cream } from "../components/ProductCard";
import Select from "../components/Select";

/** One word of the site's, read as a plain string. */
function useLabel(k: string): string {
  return useContent<string>(k);
}

/**
 * THE CATALOGUE: a centred head over what there is and how many, the
 * categories as pills, a search and a sort, then the label and the notice to
 * narrow by down the left, and the same card as everywhere else, three
 * across beside the rail.
 *
 * Everything that narrows the list lives in the address (useTableQuery): the
 * category, the labels, the notice, the words typed, the order — so
 * "cheesecakes ready by tomorrow" is a link somebody can send, and coming
 * back from a product lands on the same list. A search that finds nothing
 * says so and offers the way back.
 */
export default function Shop() {
  usePageMeta("pages.shop.title", "pages.shop.description");
  const t = useTableQuery({ size: 12 });
  const departments = useCollection<Department>("categories", { pageSize: 24 }).items;
  const chosen = t.list("category");
  const notice = t.list("notice").map(Number);
  const { items, total, page, pages } = useCollection<Product>("products", {
    where: { status: "live", category: chosen, tag: t.list("tag"), lead_days: notice },
    q: t.q, search: ["name", "fact", "description", "ingredients"], sort: t.sort, page: t.page, pageSize: t.size,
  });
  const one = chosen.length === 1 ? departments.find((d) => d.id === chosen[0]) : undefined;
  const placeholder = useLabel("pages.shop.search_placeholder");
  const searchLabel = useLabel("pages.shop.search_label");
  const sortOptions = [
    { value: "", label: useLabel("pages.shop.sort_featured") },
    { value: "price", label: useLabel("pages.shop.sort_price_low") },
    { value: "-price", label: useLabel("pages.shop.sort_price_high") },
    { value: "name", label: useLabel("pages.shop.sort_name") },
  ];
  const tagName = { bestseller: useLabel("pages.shop.tag_bestseller"), new: useLabel("pages.shop.tag_new"), seasonal: useLabel("pages.shop.tag_seasonal") };
  const noticeName = { 1: useLabel("pages.shop.notice_1"), 2: useLabel("pages.shop.notice_2") };

  // The box keeps what is being typed; the address takes it a moment later,
  // so a space typed at the end of a word is not trimmed away under the cursor.
  const [text, setText] = useState(t.q);
  useEffect(() => {
    const id = window.setTimeout(() => { if (text.trim() !== t.q) t.setQ(text); }, 300);
    return () => window.clearTimeout(id);
  }, [text, t]);
  useEffect(() => {
    setText((now) => (now.trim() === t.q ? now : t.q));
  }, [t.q]);

  return (
    <div className="py-10">
      <div className="mx-auto max-w-[40rem] text-center">
        <h1 className="text-[length:var(--size-h1)] leading-[1.1] text-ink">
          {one ? one.name : <T k="pages.shop.heading" />}
        </h1>
        <p className="mx-auto mt-5 max-w-[30rem] text-sm leading-relaxed text-ink-soft">
          {one?.line ?? <T k="pages.shop.line" />}
        </p>
        <p data-testid="shop-count" className="mt-4 text-sm text-ink-soft">
          <span data-count="" className="font-semibold tabular-nums text-ink">{total}</span>{" "}<T k="pages.shop.count" />
        </p>
      </div>

      <nav aria-label="Categories" className="mt-8 flex flex-wrap justify-center gap-2">
        <button type="button" onClick={() => t.set("category", "")} aria-pressed={chosen.length === 0} data-testid="pill-all"
          className={`${chosen.length === 0 ? brown : cream} min-h-10`}><T k="pages.shop.all" /></button>
        {departments.map((d) => {
          const on = chosen.length === 1 && chosen[0] === d.id;
          return (
            <button key={d.id} type="button" onClick={() => t.set("category", d.id)} aria-pressed={on} data-testid={`pill-${d.id}`}
              className={`${on ? brown : cream} min-h-10`}>{d.name}</button>
          );
        })}
      </nav>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative flex min-w-0 flex-1 items-center sm:max-w-md">
          <Icon name="search" size={18} className="pointer-events-none absolute left-4 text-ink-soft" />
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} aria-label={searchLabel} maxLength={MAX_LENGTH.name} data-testid="shop-search"
            className="min-w-0 flex-1 appearance-none rounded-[var(--radius-sm)] border border-field bg-transparent py-3 pl-11 pr-4 text-base text-ink outline-none placeholder:text-ink-soft focus:border-ink" />
        </label>
        <div className="sm:w-60">
          <Select value={t.sort} onChange={(v) => t.set("sort", v)} options={sortOptions} aria-label={useLabel("pages.shop.sort")} />
        </div>
      </div>
      {t.q && (
        <p className="mt-4 text-sm text-ink-soft"><T k="pages.shop.searching" />{" "}<span className="font-medium text-ink">“{t.q}”</span></p>
      )}

      <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:gap-12">
        <FilterRail
          className="lg:w-48 lg:shrink-0"
          clear={<T k="pages.shop.clear" />}
          groups={[
            { key: "tag", label: <T k="pages.shop.filter_label" />, options: Object.entries(tagName) },
            { key: "notice", label: <T k="pages.shop.filter_notice" />, options: Object.entries(noticeName).map(([k, v]) => [k, v] as const) },
          ]}
        />
        <div className="min-w-0 flex-1">
          {items.length === 0 ? (
            <div className="rounded bg-surface px-6 py-16 text-center">
              <T k="pages.shop.empty" as="p" className="font-display text-2xl text-ink" />
              <T k="pages.shop.empty_line" as="p" className="mx-auto mt-3 max-w-[30rem] text-sm text-ink-soft" />
              <button type="button" onClick={t.clear} data-testid="shop-clear" className={`mt-6 ${brown}`}>
                <T k="pages.shop.clear" />
              </button>
            </div>
          ) : (
            <Grid max={3}>
              {items.map((p) => <ProductCard key={p.id} product={p} />)}
            </Grid>
          )}
          {pages > 1 && (
            <nav aria-label="Pages" className="mt-12 flex items-center justify-center gap-4 text-sm">
              <button type="button" disabled={page <= 1} onClick={() => t.setPage(page - 1)} className={`${cream} inline-flex items-center gap-2 disabled:opacity-50`}>
                <Icon name="back" size={16} /><T k="pages.shop.previous" />
              </button>
              <span className="tabular-nums text-ink-soft">{page} <T k="pages.shop.page_of" /> {pages}</span>
              <button type="button" disabled={page >= pages} onClick={() => t.setPage(page + 1)} className={`${cream} inline-flex items-center gap-2 disabled:opacity-50`}>
                <T k="pages.shop.next" /><Icon name="next" size={16} />
              </button>
            </nav>
          )}
        </div>
      </div>
      <p className="mt-12 text-center text-sm text-ink-soft">
        <Link to="/policies/delivery" className="underline underline-offset-4 hover:text-ink"><T k="footer.delivery" /></Link>
      </p>
    </div>
  );
}
