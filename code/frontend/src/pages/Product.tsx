import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { T } from "../editable";
import { useRecordMeta } from "../seo";
import { useCollection, useRecord } from "../data";
import { addToCart } from "../lib/cart";
import { formatDate, formatPrice } from "../lib/format";
import { fromPrice, picturesOf, ratingOf, sizesOf, type Department, type Product as Item, type Review, type Size } from "../lib/shop";
import Icon from "../components/Icon";
import ProductCard, { brown, cream } from "../components/ProductCard";
import ProductGallery from "../components/ProductGallery";
import ProductTabs from "../components/ProductTabs";
import QuantityStepper from "../components/QuantityStepper";
import Rating from "../components/Rating";
import RelatedRow from "../components/RelatedRow";
import SectionHead from "../components/SectionHead";
import SpecList from "../components/SpecList";
import VariantPicker from "../components/VariantPicker";

/**
 * ONE PRODUCT, and everything somebody deciding about it asks: the pictures
 * at the left on the same pale tile as the cards, and at the right the name,
 * what customers think of it, the price of the size chosen — large — the
 * sizes, how many, and THE PAIR. Under both, the sizes laid out to compare
 * (what each serves and costs), what it is made of, the longer answers on
 * tabs, and three more from the same shelf.
 *
 * The price follows the size, and so does the cart: a size is a variant of
 * the cart line, not a note.
 */
export default function Product() {
  const { id } = useParams();
  const { item } = useRecord<Item>("products", id);
  useRecordMeta(item ? { name: item.name, description: item.description, image: item.image, price: fromPrice(item), currency: "VND" } : null);
  const departments = useCollection<Department>("categories", { pageSize: 24 }).items;
  const reviews = useCollection<Review>("reviews", { where: { product: id }, sort: "-date", pageSize: 50 }).items;
  const siblings = useCollection<Item>("products", { where: { category: item?.category, status: "live" }, pageSize: 1 }).total;
  if (!item) {
    return (
      <div className="flex flex-col items-center gap-6 py-24 text-center">
        <T k="pages.product.missing" as="h1" className="text-[length:var(--size-h1)] text-ink" />
        <Link to="/shop" className={brown}><T k="pages.product.back" /></Link>
      </div>
    );
  }
  const department = departments.find((d) => d.id === item.category);
  return (
    <div className="py-8">
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-sm text-ink-soft">
        <Link to="/shop" className="hover:text-ink"><T k="pages.shop.crumb" /></Link>
        {department && (<><Icon name="next" size={14} /><Link to={`/shop?category=${department.id}`} className="hover:text-ink">{department.name}</Link></>)}
      </nav>
      <Buy item={item} reviews={reviews} />
      <Details item={item} department={department} reviews={reviews} />
      <RelatedRow<Item> collection="products" exclude={item.id} where={siblings >= 4 ? { category: item.category, status: "live" } : { status: "live" }} max={3} className="mt-20"
        title={<SectionHead k="pages.product.related_head" />}>
        {(p) => <ProductCard product={p} />}
      </RelatedRow>
    </div>
  );
}

/** The first screen: the pictures, and the name, rating, price, sizes and the pair. */
function Buy({ item, reviews }: { item: Item; reviews: Review[] }) {
  const navigate = useNavigate();
  const [size, setSize] = useState("");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const sizes = sizesOf(item);
  const chosen = sizes.find((s) => s.label === size) ?? sizes[0];
  const lead = (item.lead_days ?? 1) >= 2 ? 2 : 1;
  const line = { id: item.id, name: item.name, price: chosen?.price ?? item.price, image: item.image, variant: chosen?.label };
  const buy = () => { addToCart(line, qty); setAdded(true); };
  return (
    <section className="grid gap-10 lg:grid-cols-[7fr_5fr] lg:gap-14">
      <ProductGallery images={picturesOf(item)} alt={item.name} aspect="1/1" focus={item.image_focus} />
      <div data-record={`products:${item.id}`} className="flex min-w-0 flex-col gap-5">
        <h1 data-testid="product-name" className="text-[length:var(--size-h1)] leading-[1.1] text-ink">{item.name}</h1>
        <RatingLine reviews={reviews} />
        {item.fact && <p className="text-[0.9375rem] leading-relaxed text-ink-soft">{item.fact}</p>}
        <p className="flex items-baseline gap-3">
          <span data-testid="product-price" className="text-4xl font-semibold tabular-nums tracking-tight text-ink">{formatPrice(chosen?.price ?? item.price)}</span>
          {chosen && sizes.length > 1 && <span className="text-sm text-ink-soft"><T k="pages.product.price_for" /> {chosen.name}</span>}
        </p>
        <VariantPicker
          label={<T k="pages.product.size" />}
          options={sizes.map((s) => ({ value: s.label, label: <SizeChip size={s} /> }))}
          value={chosen?.label ?? ""}
          onChange={(v) => { setSize(v); setAdded(false); }}
        />
        <div className="flex flex-wrap items-center gap-3">
          <QuantityStepper value={qty} onChange={(v) => { setQty(v); setAdded(false); }} />
          <button type="button" onClick={buy} data-testid="product-add" className={`inline-flex flex-1 items-center justify-center gap-2 ${cream} py-3.5`}>
            <Icon name={added ? "check" : "cart"} size={18} />
            <T k={added ? "pages.product.added" : "pages.product.add"} />
          </button>
          <button type="button" onClick={() => { buy(); navigate("/checkout"); }} data-testid="product-buy" className={`inline-flex flex-1 items-center justify-center ${brown} py-3.5`}>
            <T k="pages.product.buy" />
          </button>
        </div>
        <ul className="flex flex-col gap-3 rounded bg-surface p-5 text-sm text-ink">
          <li className="flex items-center gap-3"><Icon name="hours" size={18} className="text-ink-soft" /><T k={`pages.product.notice_${lead}`} /></li>
          <li className="flex items-center gap-3"><Icon name="shipping" size={18} className="text-ink-soft" /><T k="pages.product.delivery" /></li>
        </ul>
      </div>
      <SizePicks sizes={sizes} chosen={chosen?.label} onPick={(l) => { setSize(l); setAdded(false); }} />
    </section>
  );
}

function SizeChip({ size }: { size: Size }) {
  return (
    <span className="flex flex-col items-start gap-0.5 py-0.5 text-left">
      <span className="font-medium">{size.name}</span>
      {size.serves && <span className="text-xs opacity-80">{size.serves}</span>}
    </span>
  );
}

function RatingLine({ reviews }: { reviews: Review[] }) {
  const { average, count } = ratingOf(reviews);
  if (count === 0) return null;
  return (
    <a href="#reviews" className="flex items-center gap-2 text-sm text-ink-soft">
      <Rating value={average} />
      <span className="font-semibold tabular-nums text-ink">{average.toFixed(1)}</span>
      <span><T k="pages.product.rated" /> <span className="tabular-nums">{count}</span> <T k="pages.product.reviews_word" /></span>
    </a>
  );
}

/** The sizes laid out to compare: what each one is, whom it serves, what it costs. Pick one by its row. */
function SizePicks({ sizes, chosen, onPick }: { sizes: Size[]; chosen?: string; onPick: (label: string) => void }) {
  if (sizes.length < 2) return null;
  return (
    <div className="lg:col-span-2">
      <T k="pages.product.sizes_title" as="h2" className="mb-5 text-[length:var(--size-h2)] leading-[1.1] text-ink" />
      <table data-testid="sizes-table" className="w-full max-w-3xl text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs uppercase tracking-wider text-ink-soft">
            <th scope="col" className="py-3 pr-4 font-normal"><T k="pages.product.col_size" /></th>
            <th scope="col" className="py-3 pr-4 font-normal"><T k="pages.product.col_serves" /></th>
            <th scope="col" className="py-3 text-right font-normal"><T k="pages.product.col_price" /></th>
          </tr>
        </thead>
        <tbody>
          {sizes.map((s) => (
            <tr key={s.label} onClick={() => onPick(s.label)} className={`cursor-pointer border-b border-line ${s.label === chosen ? "bg-surface" : "hover:bg-surface"}`}>
              <td className="py-4 pl-3 pr-4 font-medium text-ink">{s.name}</td>
              <td className="py-4 pr-4 text-ink-soft">{s.serves}</td>
              <td className="py-4 pr-3 text-right text-base font-semibold tabular-nums text-ink">{formatPrice(s.price)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** What it is made of, and the longer answers behind tabs. */
function Details({ item, department, reviews }: { item: Item; department?: Department; reviews: Review[] }) {
  const lead = (item.lead_days ?? 1) >= 2 ? 2 : 1;
  const { count } = ratingOf(reviews);
  return (
    <>
      <section className="mt-14 max-w-3xl">
        <SpecList items={[
          [<T key="c" k="pages.product.spec_category" />, department?.name],
          [<T key="n" k="pages.product.spec_notice" />, <T key="nn" k={`pages.product.notice_days_${lead}`} />],
          [<T key="i" k="pages.product.spec_ingredients" />, item.ingredients],
          [<T key="a" k="pages.product.spec_allergens" />, item.allergens],
          [<T key="k" k="pages.product.spec_keeps" />, item.storage],
        ]} />
      </section>
      <ProductTabs className="mt-14" tabs={[
        { label: <T k="pages.product.tab_about" />, content: <About item={item} /> },
        { label: <T k="pages.product.tab_delivery" />, content: <DeliveryNote /> },
        { label: <span id="reviews"><T k="pages.product.tab_reviews" />{count > 0 ? ` (${count})` : ""}</span>, content: <ReviewList reviews={reviews} /> },
      ]} />
    </>
  );
}

function About({ item }: { item: Item }) {
  return (
    <div className="max-w-[62ch] space-y-3 leading-relaxed text-ink">
      <p>{item.description}</p>
      {item.category === "birthday-cakes" && <p className="text-sm text-ink-soft"><T k="pages.product.message_note" /></p>}
    </div>
  );
}

function DeliveryNote() {
  return (
    <div className="max-w-[62ch] space-y-3 leading-relaxed text-ink">
      <T k="pages.product.delivery_title" as="h3" className="text-lg" />
      <T k="pages.product.delivery_body" as="p" />
      <Link to="/policies/delivery" className="inline-flex items-center gap-2 text-sm font-medium text-accent underline-offset-4 hover:underline">
        <Icon name="shipping" size={16} /><T k="footer.delivery" />
      </Link>
    </div>
  );
}

function ReviewList({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) return <T k="pages.product.reviews_none" as="p" className="text-ink-soft" />;
  return (
    <ul className="grid max-w-3xl gap-6">
      {reviews.map((r) => (
        <li key={r.id} data-record={`reviews:${r.id}`} className="border-b border-line pb-6">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <Rating value={r.rating} size={15} />
            <span className="font-medium text-ink">{r.name}</span>
            <span className="tabular-nums text-ink-soft">{formatDate(r.date)}</span>
          </p>
          <p className="mt-2 leading-relaxed text-ink">{r.text}</p>
        </li>
      ))}
    </ul>
  );
}
