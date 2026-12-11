import { afterEach, describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { useRecordMeta, type RecordMeta } from "../seo";

function Page({ record }: { record: RecordMeta | null }) {
  useRecordMeta(record);
  return null;
}

const ld = () => document.getElementById("record-product-data")?.textContent ?? "";

// A record's own page is titled by the record, not by its route: eighteen
// bouquets that all said "Flowers — Cỏ May" were one page eighteen times to a
// search engine (run 334be287).
describe("useRecordMeta", () => {
  afterEach(() => {
    document.head.innerHTML = "";
    document.title = "";
  });

  it("titles the page by the record and describes it", () => {
    render(<Page record={{ name: "Blush Rose Bouquet", fact: "Round, hand-tied", image: "/images/rose.webp", price: 380000 }} />);
    expect(document.title.startsWith("Blush Rose Bouquet")).toBe(true);
    expect(document.querySelector('meta[name="description"]')?.getAttribute("content")).toBe("Round, hand-tied");
    expect(document.querySelector('meta[property="og:image"]')?.getAttribute("content")).toMatch(/^https?:\/\/.+\/images\/rose\.webp$/);
  });

  it("writes the product's price for a search engine, and nothing for a record with none", () => {
    const { unmount } = render(<Page record={{ name: "Rose", price: 380000 }} />);
    const data = JSON.parse(ld());
    expect(data["@type"]).toBe("Product");
    expect(data.offers.price).toBe(380000);
    expect(data.offers.priceCurrency).toMatch(/^[A-Z]{3}$/);
    unmount();
    expect(ld()).toBe("");
    render(<Page record={{ name: "Our story" }} />);
    expect(ld()).toBe("");
  });

  it("leaves the page alone while the record is loading", () => {
    document.title = "Before";
    render(<Page record={null} />);
    expect(document.title).toBe("Before");
  });

  it("cannot close its own script with the record's words", () => {
    render(<Page record={{ name: "</script><b>x", price: 1 }} />);
    expect(ld()).not.toContain("</script>");
  });
});
