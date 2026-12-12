import { type ReactNode } from "react";
import { Picture } from "../picture";

/**
 * THE OPENING OF EVERY PAGE BEHIND THE HOME PAGE: a photograph with its serif
 * heading laid straight on it, centred, and the line under it — the hero's
 * arrangement at a smaller height. A page of words or of choices opens on a
 * picture of the bakery's world, never on a bare heading.
 *
 * `title` is the heading element itself (an <h1>), so each page keeps its own
 * words and keys.
 */
export default function PageBand({ image, title, line, children, className = "" }: {
  image?: string;
  title: ReactNode;
  line?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section className={`relative mt-6 flex min-h-[15rem] flex-col items-center justify-end overflow-hidden rounded bg-[var(--photo-deep)] px-6 py-10 text-center text-[var(--on-photo)] lg:min-h-[19rem] ${className}`}>
      {image && <Picture src={image} alt="" loading="eager" width={1600} height={700} motion="parallax" className="absolute inset-0 h-full w-full object-cover" />}
      <span className="absolute inset-0 bg-[linear-gradient(0deg,var(--scrim),transparent_90%)]" />
      <span className="absolute inset-0 bg-[var(--photo-deep)] opacity-30" />
      <div className="relative flex w-full max-w-[40rem] flex-col items-center gap-5 [text-shadow:0_1px_16px_var(--scrim)]">
        {title}
        {line && <p className="max-w-[34rem] text-[0.9375rem] leading-relaxed">{line}</p>}
        {children}
      </div>
    </section>
  );
}
