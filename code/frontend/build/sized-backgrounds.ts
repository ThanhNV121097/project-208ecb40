/**
 * The built stylesheet's own backgrounds, sized for the screen.
 *
 * When the site is built for publishing, every picture under /images/ has
 * smaller copies beside it (`<name>.w720.webp`, `.w1080.webp`, `.w1600.webp`;
 * picture-sizes.sh). A CSS `background-image` of one of those pictures is
 * given a second declaration that names the copies by pixel density, so a
 * phone is sent one of them and a browser without `image-set()` keeps the
 * plain declaration before it.
 */
const BACKGROUND = /(background-image\s*:\s*)url\((["']?)(\/images\/[^)"']+?)\.(?:webp|jpe?g|png)\2\)/gi;

export function sizedBackgrounds(css: string): string {
  return css.replace(BACKGROUND, (whole, property: string, _quote: string, stem: string) => {
    const set = [[720, "1x"], [1080, "2x"], [1600, "3x"]]
      .map(([width, density]) => `url(${stem}.w${width}.webp) ${density}`)
      .join(",");
    return `${whole};${property}image-set(${set})`;
  });
}
