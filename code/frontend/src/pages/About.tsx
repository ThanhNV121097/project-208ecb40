import { Link } from "react-router-dom";
import { T } from "../editable";
import { useCollection } from "../data";
import { usePageMeta } from "../seo";
import { formatDate } from "../lib/format";
import { ratingOf, type Member, type Product, type Review } from "../lib/shop";
import Icon from "../components/Icon";
import PageBand from "../components/PageBand";
import { brown } from "../components/ProductCard";
import Rating from "../components/Rating";
import { Picture } from "../picture";

/**
 * WHO IS BEHIND IT: the story of how an order is baked, told once and short;
 * the three steps from order to door; what the bakery will not do; the four
 * people in the kitchen, as names and what each does, because there are no
 * photographs of them to show; and what customers say, on the band of soft
 * colour, with the average worked out from the reviews themselves.
 */
export default function About() {
  usePageMeta("pages.about.title", "pages.about.description");
  const team = useCollection<Member>("team", { pageSize: 12 }).items;
  const newest = useCollection<Review>("reviews", { sort: "-date", pageSize: 6 }).items;
  const all = useCollection<Review>("reviews", { pageSize: 200 }).items;
  const products = useCollection<Product>("products", { pageSize: 100 }).items;
  const { average, count } = ratingOf(all);
  return (
    <div className="pb-6">
      <PageBand
        image="/images/s-flour.webp"
        title={<T k="pages.about.hero_title" as="h1" className="text-[length:var(--size-h1)] leading-[1.1]" />}
        line={<T k="pages.about.hero_line" />}
      />

      <section className="mt-20 grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <T k="pages.about.story_title" as="h2" className="text-[length:var(--size-h2)] leading-[1.1] text-ink" />
          <T k="pages.about.story_1" as="p" className="mt-5 max-w-[60ch] leading-relaxed text-ink" />
          <T k="pages.about.story_2" as="p" className="mt-4 max-w-[60ch] leading-relaxed text-ink-soft" />
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded bg-[var(--photo-deep)]">
          <Picture src="/images/s-baker-dough.webp" alt="" width={1200} height={900} className="absolute inset-0 h-full w-full object-cover" />
        </div>
      </section>

      <section className="mt-24">
        <T k="pages.about.steps_title" as="h2" className="mb-10 block text-center text-[length:var(--size-h2)] leading-[1.1] text-ink" />
        <ol className="grid gap-4 md:grid-cols-3 lg:gap-5">
          {([["cart", 1], ["fresh", 2], ["shipping", 3]] as const).map(([icon, n]) => (
            <li key={n} className="flex flex-col gap-3 rounded bg-surface p-6">
              <span className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-accent text-sm font-medium tabular-nums text-accent-ink">{n}</span>
                <Icon name={icon} size={22} className="text-accent" />
              </span>
              <T k={`pages.about.step_${n}`} as="h3" className="text-xl text-ink" />
              <T k={`pages.about.step_${n}_line`} as="p" className="text-sm leading-relaxed text-ink-soft" />
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-24">
        <T k="pages.about.values_title" as="h2" className="mb-10 block text-center text-[length:var(--size-h2)] leading-[1.1] text-ink" />
        <ul className="grid gap-x-10 gap-y-8 md:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <li key={n} className="border-t border-ink pt-5">
              <T k={`pages.about.value_${n}`} as="h3" className="text-xl text-ink" />
              <T k={`pages.about.value_${n}_line`} as="p" className="mt-2 max-w-[40ch] text-sm leading-relaxed text-ink-soft" />
            </li>
          ))}
        </ul>
      </section>

      {team.length > 0 && (
        <section className="mt-24">
          <div className="mx-auto mb-10 max-w-[34rem] text-center">
            <T k="pages.about.team_title" as="h2" className="text-[length:var(--size-h2)] leading-[1.1] text-ink" />
            <T k="pages.about.team_line" as="p" className="mt-3 text-sm text-ink-soft" />
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {team.map((m) => (
              <li key={m.id} data-record={`team:${m.id}`} className="flex min-w-0 flex-col gap-2 rounded bg-surface p-6">
                <span className="text-xs uppercase tracking-wider text-ink-soft">{m.role}</span>
                <span className="break-words font-display text-2xl font-semibold tracking-tight text-ink">{m.name}</span>
                <span className="line-clamp-4 break-words text-sm leading-relaxed text-ink-soft">{m.line}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {newest.length > 0 && (
        <section className="mt-24 rounded bg-[var(--accent-soft)] px-6 py-16 lg:px-12">
          <div className="mx-auto mb-10 max-w-[34rem] text-center">
            <T k="pages.about.reviews_title" as="h2" className="text-[length:var(--size-h2)] leading-[1.1] text-ink" />
            <T k="pages.about.reviews_line" as="p" className="mt-3 text-sm text-ink-soft" />
            <p className="mt-4 flex items-center justify-center gap-2 text-sm">
              <Rating value={average} /><span className="font-semibold tabular-nums">{average.toFixed(1)}</span>
              <T k="home.reviews.rated" className="text-ink-soft" /><span data-count="" className="font-semibold tabular-nums">{count}</span>
            </p>
          </div>
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {newest.map((r) => (
              <li key={r.id} data-record={`reviews:${r.id}`} className="flex flex-col gap-4 rounded bg-ground p-6">
                <Rating value={r.rating} size={16} />
                <p className="line-clamp-5 break-words text-[0.9375rem] leading-relaxed text-ink">{r.text}</p>
                <p className="mt-auto flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-xs text-ink-soft">
                  <span className="font-medium text-ink">{r.name}</span>
                  <Link to={`/shop/${r.product}`} className="underline-offset-4 hover:underline">{products.find((p) => p.id === r.product)?.name}</Link>
                  <span className="tabular-nums">{formatDate(r.date, "medium")}</span>
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-24 text-center">
        <T k="pages.about.cta" as="h2" className="text-[length:var(--size-h2)] leading-[1.1] text-ink" />
        <T k="pages.about.cta_line" as="p" className="mx-auto mt-3 max-w-[26rem] text-sm text-ink-soft" />
        <Link to="/shop" className={`mt-6 inline-block ${brown}`}><T k="nav.cta.label" /></Link>
      </section>
    </div>
  );
}
