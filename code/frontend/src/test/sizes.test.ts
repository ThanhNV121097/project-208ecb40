import { afterEach, describe, expect, it, vi } from "vitest";
import { sizesFor, srcSetFor } from "../lib/sizes";

describe("pictures sized for a phone", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("promises no copies where none were made", () => {
    vi.stubEnv("VITE_PICTURE_SIZES", "");
    expect(srcSetFor("/images/products/rose.webp")).toBeUndefined();
  });

  it("names the four copies of one of the site's own pictures", () => {
    vi.stubEnv("VITE_PICTURE_SIZES", "1");
    expect(srcSetFor("/images/products/rose.webp")).toBe(
      "/images/products/rose.w480.webp 480w, /images/products/rose.w720.webp 720w, /images/products/rose.w1080.webp 1080w, /images/products/rose.w1600.webp 1600w",
    );
    expect(srcSetFor("/images/hero.JPG")).toContain("/images/hero.w1080.webp 1080w");
  });

  it("leaves alone what picture-sizes.sh never sees", () => {
    vi.stubEnv("VITE_PICTURE_SIZES", "1");
    for (const src of ["https://cdn.example.com/a.webp", "/api/v1/files/ab.webp", "/images/logo.svg", "data:image/png;base64,AA", "/images/a.webp?v=2", ""]) {
      expect(srcSetFor(src)).toBeUndefined();
    }
  });

  it("lets a lazy picture measure its own box", () => {
    expect(sizesFor(true, "50vw")).toBe("auto, 50vw");
    expect(sizesFor(false, "50vw")).toBe("50vw");
  });
});
