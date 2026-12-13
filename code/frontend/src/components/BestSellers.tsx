import { useCollection } from "../data";
import type { Product } from "../lib/shop";
import Grid from "./Grid";
import ProductCard from "./ProductCard";
import SectionHead from "./SectionHead";

/** Three best sellers under a centred head: what an empty cart or an empty checkout offers instead of nothing. */
export default function BestSellers() {
  const best = useCollection<Product>("products", { where: { status: "live", tag: "bestseller" }, pageSize: 3 }).items;
  if (best.length === 0) return null;
  return (
    <section className="mt-20">
      <SectionHead k="home.goods" />
      <Grid max={3} phone={1}>{best.map((p) => <ProductCard key={p.id} product={p} />)}</Grid>
    </section>
  );
}
