import { Link, useNavigate } from "react-router-dom";
import { T } from "../editable";
import ProductImage from "./ProductImage";
import { useCollection } from "../data";
import { addToCart } from "../lib/cart";
import { formatPrice } from "../lib/format";
import { sizesOf, type Department, type Product } from "../lib/shop";

export const cream = "rounded-[var(--radius-sm)] bg-surface px-5 py-2.5 text-sm font-medium text-ink hover:opacity-90";
export const white = "rounded-[var(--radius-sm)] border border-field bg-ground px-5 py-2.5 text-sm font-medium text-ink hover:opacity-90";
export const brown = "rounded-[var(--radius-sm)] bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink hover:opacity-90";

// The pair's labels never wrap. A card about 230px wide (a tablet's three
// across) holds them side by side; a narrower one (two across a phone) stacks
// them, which the card measures for itself with a container query.
const pair = "whitespace-nowrap rounded-[var(--radius-sm)] px-3 py-2.5 text-sm font-medium hover:opacity-90 @[13rem]:flex-1";

/**
 * A PRODUCT, AS THIS LOOK SHOWS ONE: the thing on a pale tile, then THE PRICE
 * ABOVE THE NAME — large, with the shelf it belongs to as a small chip at its
 * right — the name, one line about it, and under every product THE PAIR: a
 * cream button that puts it in the cart and a brown one that buys it now.
 *
 * A cake comes in sizes, so the price is the smallest size's and says so
 * ("From"); the pair adds that smallest size, and the page of the product
 * is where the others are chosen.
 */
export default function ProductCard({ product, eager = false }: { product: Product; eager?: boolean }) {
  const navigate = useNavigate();
  const departments = useCollection<Department>("categories", { pageSize: 24 }).items;
  const collection = departments.find((d) => d.id === product.category)?.name;
  const sizes = sizesOf(product);
  const first = sizes[0];
  const line = { id: product.id, name: product.name, price: first?.price ?? product.price, image: product.image, variant: first?.label };
  return (
    <article data-record={`products:${product.id}`} className="@container flex h-full flex-col">
      <Link to={`/shop/${product.id}`} data-testid={`card-${product.id}`} className="group block flex-1">
        <ProductImage src={product.image} hover={product.image_back} alt={product.name} aspect="1/1" focus={product.image_focus} eager={eager} />
        <span className="mt-5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <span className="flex items-baseline gap-1.5">
            {sizes.length > 1 && <T k="home.from" className="text-xs text-ink-soft" />}
            <span className="text-xl font-semibold tabular-nums tracking-tight text-ink">{formatPrice(line.price)}</span>
          </span>
          {collection && <span className="max-w-full rounded-full bg-surface px-2.5 py-0.5 text-[0.6875rem] text-ink-soft break-words">{collection}</span>}
        </span>
        <span className="mt-3 line-clamp-2 min-w-0 text-[0.9375rem] font-medium text-ink underline-offset-4 break-words group-hover:underline">{product.name}</span>
        <span className="mt-1.5 line-clamp-2 min-h-[3.25em] min-w-0 text-xs leading-relaxed text-ink-soft break-words">{product.fact ?? product.description}</span>
      </Link>
      <div className="mt-4 flex flex-col gap-2 @[13rem]:flex-row">
        <button type="button" data-testid={`add-${product.id}`} onClick={() => addToCart(line)} className={`bg-surface text-ink ${pair}`}>
          <T k="home.add" />
        </button>
        <button type="button" data-testid={`buy-${product.id}`} onClick={() => { addToCart(line); navigate("/checkout"); }} className={`bg-accent text-accent-ink ${pair}`}>
          <T k="home.buy" />
        </button>
      </div>
    </article>
  );
}
