import { Link } from "react-router-dom";
import { formatDate } from "../lib/format";
import type { Review } from "../lib/shop";
import Rating from "./Rating";

/**
 * One customer's review as a card in a row: the stars, up to three lines of
 * what they wrote, and an attribution of two fixed lines — who and when, then
 * which cake. A review can run to 200 characters and a name or a cake's name
 * to its field's limit, so every part is clamped: cards in a row keep one
 * height whatever the records hold.
 */
export default function ReviewCard({ review, product }: { review: Review; product?: string }) {
  return (
    <li data-record={`reviews:${review.id}`} className="flex min-w-0 flex-col gap-4 rounded bg-ground p-6">
      <Rating value={review.rating} size={16} />
      <p className="line-clamp-3 min-h-[4.875em] break-words text-[0.9375rem] leading-relaxed text-ink">{review.text}</p>
      <div className="mt-auto flex min-w-0 flex-col gap-1 text-xs leading-snug text-ink-soft">
        <p className="flex items-baseline justify-between gap-3">
          <span className="line-clamp-1 min-w-0 break-words font-medium text-ink">{review.name}</span>
          <span className="shrink-0 tabular-nums">{formatDate(review.date)}</span>
        </p>
        <Link to={`/shop/${review.product}`} className="line-clamp-1 min-h-[1.375em] break-words underline-offset-4 hover:underline">{product}</Link>
      </div>
    </li>
  );
}
