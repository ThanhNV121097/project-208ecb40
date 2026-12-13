import { useState } from "react";
import { Link } from "react-router-dom";
import { T, useContent, useList } from "../editable";
import { usePageMeta } from "../seo";
import { useCollection } from "../data";
import { Picture } from "../picture";
import { SplitHeading } from "../motion";
import { formatDate } from "../lib/format";
import { ratingOf, type Department, type Product, type Promise as Promised, type Review, type Slide } from "../lib/shop";
import Grid from "../components/Grid";
import Icon from "../components/Icon";
import PhotoCard from "../components/PhotoCard";
import ProductCard, { cream } from "../components/ProductCard";
import Rating from "../components/Rating";
import SectionHead from "../components/SectionHead";
import SiteHeader from "../components/SiteHeader";

const onPhotoDark = "rounded-[var(--radius-sm)] bg-[var(--pill-dark)] px-5 py-2.5 text-sm font-medium text-[var(--on-photo)] [text-shadow:none]";
const onPhotoLight = "rounded-[var(--radius-sm)] bg-[var(--pill-light)] px-5 py-2.5 text-sm font-medium text-ink [text-shadow:none]";

/**
 * THE HOME PAGE. One photograph fills the first screen, brown throughout,
 * with the header across its top in cream and the serif line over its left;
 * under it three promises, each a photograph with its words laid on it; then
 * the goods, three to a row, under a centred head; then the categories as a
 * mosaic of photographs; and last, what customers say, on the one band of
 * soft colour.
 *
 * Every heading is centred and every heading is the serif. A band with
 * nothing in it is not drawn.
 */
export default function Home() {
  usePageMeta("pages.home.title", "pages.home.description");
  const products = useCollection<Product>("products", { where: { status: "live", tag: ["bestseller", "new"] }, pageSize: 6 }).items;
  const departments = useCollection<Department>("categories", { pageSize: 12 }).items;
  const promises = useList<Promised>("home.promises");
  return (
    <>
      <Hero />

      {promises.length > 0 && (
        <section className="flex flex-col gap-4 pt-16 md:flex-row lg:gap-5">
          {promises.slice(0, 3).map((p, i) => (
            <PhotoCard key={p.title} to={p.href} image={p.image} alt="" className="aspect-[4/5] md:aspect-[7/10] md:flex-1">
              <T k={`home.promises.${i}.title`} as="span" className="max-w-[18ch] text-xl font-medium leading-snug lg:text-[1.375rem]" />
              <T k={`home.promises.${i}.cta`} as="span" className={i === 2 ? onPhotoLight : onPhotoDark} />
            </PhotoCard>
          ))}
        </section>
      )}

      {products.length > 0 && (
        <section className="pt-20">
          <SectionHead k="home.goods" />
          <Grid max={3} phone={1}>{products.map((p) => <ProductCard key={p.id} product={p} />)}</Grid>
          <p className="mt-12 text-center">
            <Link to="/shop" data-testid="goods-all" className={`inline-block border border-[var(--accent)] ${cream}`}><T k="home.goods.more" /></Link>
          </p>
        </section>
      )}

      {departments.length > 0 && <Collections items={departments} />}

      <Reviews />
    </>
  );
}

/**
 * The hero: up to three photographs, one at a time, each with its own serif
 * line and cream button — and the pair of round arrows at the picture's
 * bottom right, which is how the next one is reached. Nothing turns by
 * itself, and with one photograph there are no arrows to press.
 */
function Hero() {
  const slides = useList<Slide>("hero.slides").slice(0, 3);
  const backLabel = useContent("hero.back");
  const nextLabel = useContent("hero.next");
  const [at, setAt] = useState(0);
  const i = Math.min(at, Math.max(slides.length - 1, 0));
  const slide = slides[i];
  const round = "grid h-10 w-10 place-items-center rounded-full bg-[var(--pill-dark)] text-[var(--on-photo)]";
  return (
    <section className="relative mx-[calc(var(--gutter)*-1)] flex min-h-[34rem] flex-col justify-center overflow-hidden bg-[var(--photo-deep)] text-[var(--on-photo)] lg:h-[42rem]">
      {slide?.image && <Picture key={slide.image} src={slide.image} alt="" loading="eager" motion="parallax" width={1600} height={900} className="absolute inset-0 h-full w-full object-cover" />}
      {/* The header's words, the phone's heading (full width, so carried from
          below) and, from 1024px, the reading side — each has a scrim. */}
      <span className="absolute inset-0 bg-[linear-gradient(180deg,var(--scrim),transparent_11rem),linear-gradient(0deg,var(--scrim),transparent_90%)] lg:bg-[linear-gradient(180deg,var(--scrim),transparent_11rem),linear-gradient(90deg,var(--scrim),transparent_60%)]" />
      <span className="absolute inset-0 bg-[var(--photo-deep)] opacity-30 lg:hidden" />
      <SiteHeader over />
      {slide && (
        <div className="relative mx-auto w-full max-w-page px-[var(--gutter)] pt-[var(--header-h)]">
          <SplitHeading key={i} k={`hero.slides.${i}.headline`} as="h1" className="max-w-[7.6em] text-balance text-[length:var(--size-h1)] leading-[1.08] [text-shadow:0_2px_24px_var(--scrim)]" />
          {slide.line && <T k={`hero.slides.${i}.line`} as="p" className="mt-5 w-fit max-w-[24rem] rounded-[var(--radius-sm)] bg-[var(--pill-dark)]/80 px-4 py-3 text-[0.9375rem] leading-relaxed [text-shadow:0_1px_2px_var(--pill-dark)]" />}
          <Link to={slide.href} data-testid="hero-cta" data-magnetic="" className={`mt-7 inline-block ${cream}`}><T k={`hero.slides.${i}.cta`} /></Link>
        </div>
      )}
      {slides.length > 1 && (
        <div className="absolute bottom-6 right-[var(--gutter)] flex items-center gap-2">
          <button type="button" aria-label={backLabel} data-testid="hero-back" onClick={() => setAt((i + slides.length - 1) % slides.length)} className={round}><Icon name="back" size={18} /></button>
          <button type="button" aria-label={nextLabel} data-testid="hero-next" onClick={() => setAt((i + 1) % slides.length)} className={round}><Icon name="next" size={18} /></button>
        </div>
      )}
    </section>
  );
}

/**
 * The categories as a mosaic: the first tall at the left, the next two
 * stacked at its right, and any more as a row beneath — each a photograph
 * with the category's name in the serif and a white button on it.
 */
function Collections({ items }: { items: Department[] }) {
  const card = (d: Department, className: string) => (
    <PhotoCard key={d.id} to={`/shop?category=${d.id}`} image={d.image} alt={d.name} record={`categories:${d.id}`} testid={`collection-${d.id}`} className={className}>
      <span className="line-clamp-2 max-w-full font-display text-3xl font-semibold tracking-tight break-words">{d.name}</span>
      <T k="home.collections.cta" as="span" className={onPhotoLight} />
    </PhotoCard>
  );
  const [first, ...rest] = items;
  const side = rest.slice(0, 2);
  const more = rest.slice(2);
  return (
    <section className="pt-24">
      <SectionHead k="home.collections" />
      <div className="flex flex-col gap-4 lg:h-[36rem] lg:flex-row">
        {card(first, "aspect-[4/5] lg:aspect-auto lg:w-1/2")}
        {side.length > 0 && (
          <div className="flex flex-col gap-4 lg:w-1/2">
            {side.map((d) => card(d, "aspect-[3/2] lg:aspect-auto lg:flex-1"))}
          </div>
        )}
      </div>
      {more.length > 0 && (
        <div className={`mt-4 grid gap-4 ${more.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>{more.map((d) => card(d, "aspect-[3/2] md:aspect-[2/1]"))}</div>
      )}
    </section>
  );
}

/**
 * What customers say, on the one band of soft colour: the average and the
 * number of reviews are worked out from the reviews themselves, then the
 * three newest, each with the cake it is about.
 */
function Reviews() {
  const newest = useCollection<Review>("reviews", { sort: "-date", pageSize: 3 });
  const all = useCollection<Review>("reviews", { pageSize: 200 }).items;
  const products = useCollection<Product>("products", { pageSize: 100 }).items;
  const { average, count } = ratingOf(all);
  if (newest.items.length === 0) return null;
  return (
    <section className="mt-24 rounded bg-[var(--accent-soft)] px-6 py-16 lg:px-12">
      <SectionHead k="home.reviews" />
      <p className="-mt-4 mb-10 flex items-center justify-center gap-2 text-sm text-ink">
        <Rating value={average} />
        <span className="font-semibold tabular-nums">{average.toFixed(1)}</span>
        <T k="home.reviews.rated" className="text-ink-soft" />
        <span data-count="" className="font-semibold tabular-nums">{count}</span>
      </p>
      <ul className="grid gap-4 md:grid-cols-3 lg:gap-5">
        {newest.items.map((r) => (
          <li key={r.id} data-record={`reviews:${r.id}`} className="flex flex-col gap-4 rounded bg-ground p-6">
            <Rating value={r.rating} size={16} />
            <p className="break-words text-[0.9375rem] leading-relaxed text-ink">{r.text}</p>
            <p className="mt-auto flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-xs text-ink-soft">
              <span className="font-medium text-ink">{r.name}</span>
              <Link to={`/shop/${r.product}`} className="underline-offset-4 hover:underline">{products.find((p) => p.id === r.product)?.name}</Link>
              <span className="tabular-nums">{formatDate(r.date)}</span>
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-10 text-center">
        <Link to="/about" className={`inline-block border border-[var(--accent)] ${cream}`}><T k="home.reviews.all" /></Link>
      </p>
    </section>
  );
}
