/**
 * A PHONE IS SENT A PICTURE THE SIZE OF A PHONE.
 *
 * The site's photographs are saved at up to 2000px wide, which is right for a
 * hero on a large screen and four times what a card on a phone shows. When the
 * site is built for publishing (the Dockerfile sets VITE_PICTURE_SIZES=1 and
 * runs picture-sizes.sh), every picture under /images/ gets four smaller
 * copies beside it — `<name>.w480.webp`, `.w720.webp`, `.w1080.webp`,
 * `.w1600.webp` — and
 * this is what tells the browser they are there, so it takes the smallest one
 * that is sharp in the box the picture is drawn in. 720 and 1080 are a card
 * or a column on a phone at 2x and 3x, the sizes phones are actually sold at.
 *
 * Nowhere else: a preview, the Studio's canvas and `npm run dev` have no
 * copies, so they are given no srcset and load the picture itself.
 */
export const PICTURE_WIDTHS = [480, 720, 1080, 1600] as const;

const SIZED = /^(\/images\/.+)\.(?:webp|jpe?g|png)$/i;

/** True where the copies exist: a site built for publishing, outside the Studio. */
export function picturesSized(): boolean {
  if (import.meta.env.VITE_PICTURE_SIZES !== "1") return false;
  if (typeof window !== "undefined" && new URLSearchParams(window.location.search).has("canvas")) return false;
  return true;
}

/** The srcset for one of the site's own pictures, or undefined for anything
 *  else (a picture on another host, an uploaded one, a data: URL, an SVG). */
export function srcSetFor(src: string | null | undefined): string | undefined {
  if (!src || !picturesSized()) return undefined;
  const m = SIZED.exec(src);
  if (!m) return undefined;
  return PICTURE_WIDTHS.map((w) => `${m[1]}.w${w}.webp ${w}w`).join(", ");
}

/** How wide a picture is drawn, for `sizes`. A lazy picture lets the browser
 *  measure its box ("auto"); the list after it is for one that cannot. */
export function sizesFor(lazy: boolean, wide = "100vw"): string {
  return lazy ? `auto, ${wide}` : wide;
}

/**
 * A photograph drawn as an inline background, sized for this screen:
 * `style={{ backgroundImage: backgroundImage(src) }}`. The stylesheet's own
 * backgrounds are sized at build time (build/sized-backgrounds.ts); an inline
 * one is not in the stylesheet, so it is chosen here, from the screen's width
 * and density — the smallest copy as wide as the screen in device pixels.
 * Never image-set() inline: a browser without it would draw no picture.
 */
export function backgroundImage(src: string | null | undefined): string {
  if (!src) return "none";
  const plain = `url("${src.replace(/"/g, "%22")}")`;
  if (!srcSetFor(src) || typeof window === "undefined") return plain;
  const need = window.innerWidth * (window.devicePixelRatio || 1);
  const w = PICTURE_WIDTHS.find((x) => x >= need);
  if (!w) return plain;
  return `url("${src.replace(/\.(?:webp|jpe?g|png)$/i, "")}.w${w}.webp")`;
}
