import { describe, expect, it } from "vitest";
import {
  advance, belowMinimum, deliveryFee, earliestDay, nextOrderNumber, nextStatus, noticeDays, orderTotals, servesZone, stepOf, toFreeDelivery, validateOrder,
} from "../lib/checkout";
import { commaList, fromPrice, ratingOf, sizesOf, type Product } from "../lib/shop";

const rules = {
  delivery_fee: 30000, free_delivery_from: 500000, min_order: 150000, cutoff_hour: 21,
  delivery_zones: "District 1, District 3",
};

describe("delivery charge", () => {
  it("is charged below the free threshold", () => {
    expect(deliveryFee(499999, "delivery", rules)).toBe(30000);
  });
  it("is free exactly at the threshold", () => {
    expect(deliveryFee(500000, "delivery", rules)).toBe(0);
  });
  it("is nothing for pick-up, however small the order", () => {
    expect(deliveryFee(95000, "pickup", rules)).toBe(0);
  });
  it("is nothing for an empty bag", () => {
    expect(deliveryFee(0, "delivery", rules)).toBe(0);
  });
});

describe("smallest order", () => {
  it("refuses a delivery under the minimum", () => {
    expect(belowMinimum(149999, "delivery", rules)).toBe(true);
  });
  it("accepts exactly the minimum", () => {
    expect(belowMinimum(150000, "delivery", rules)).toBe(false);
  });
  it("has no minimum for pick-up or an empty bag", () => {
    expect(belowMinimum(50000, "pickup", rules)).toBe(false);
    expect(belowMinimum(0, "delivery", rules)).toBe(false);
  });
});

describe("what is left to free delivery", () => {
  it("counts down and stops at zero", () => {
    expect(toFreeDelivery(380000, "delivery", rules)).toBe(120000);
    expect(toFreeDelivery(700000, "delivery", rules)).toBe(0);
    expect(toFreeDelivery(100000, "pickup", rules)).toBe(0);
  });
});

describe("totals", () => {
  it("adds the lines and the delivery charge", () => {
    const t = orderTotals([{ price: 98000, qty: 2 }, { price: 78000, qty: 1 }], "delivery", rules);
    expect(t).toEqual({ subtotal: 274000, fee: 30000, total: 304000 });
  });
  it("has no fee on a pick-up", () => {
    expect(orderTotals([{ price: 98000, qty: 1 }], "pickup", rules).total).toBe(98000);
  });
  it("is zero for an empty bag", () => {
    expect(orderTotals([], "delivery", rules)).toEqual({ subtotal: 0, fee: 0, total: 0 });
  });
});

describe("earliest day", () => {
  it("is tomorrow for a one-day product ordered before the cut-off", () => {
    expect(earliestDay(new Date(2026, 11, 11, 20, 59), 1, 21)).toBe("2026-12-12");
  });
  it("slips a day when ordered at the cut-off hour", () => {
    expect(earliestDay(new Date(2026, 11, 11, 21, 0), 1, 21)).toBe("2026-12-13");
  });
  it("adds two days for a birthday cake", () => {
    expect(earliestDay(new Date(2026, 11, 11, 9, 0), 2, 21)).toBe("2026-12-13");
  });
  it("rolls over a month end", () => {
    expect(earliestDay(new Date(2026, 11, 31, 10, 0), 1, 21)).toBe("2027-01-01");
  });
});

describe("notice", () => {
  const products = [{ id: "cake", lead_days: 2 }, { id: "bread", lead_days: 1 }];
  it("is the longest among the lines", () => {
    expect(noticeDays([{ id: "cake" }, { id: "bread" }], products)).toBe(2);
  });
  it("is one day for an empty bag or an unknown product", () => {
    expect(noticeDays([], products)).toBe(1);
    expect(noticeDays([{ id: "gone" }], products)).toBe(1);
  });
});

describe("delivery area", () => {
  it("matches a listed district whatever its case", () => {
    expect(servesZone(" district 3 ", rules)).toBe(true);
  });
  it("refuses one that is not listed, or none", () => {
    expect(servesZone("District 12", rules)).toBe(false);
    expect(servesZone("", rules)).toBe(false);
  });
});

describe("order numbers and status", () => {
  it("counts on from the highest number", () => {
    expect(nextOrderNumber(["MB-1042", "MB-1048", "MB-1031"])).toBe("MB-1049");
  });
  it("starts at 1001 with no orders", () => {
    expect(nextOrderNumber([])).toBe("MB-1001");
  });
  it("walks the four steps and stops", () => {
    expect(nextStatus("new")).toBe("confirmed");
    expect(nextStatus("confirmed")).toBe("baking");
    expect(nextStatus("baking")).toBe("out_for_delivery");
    expect(nextStatus("out_for_delivery")).toBe("delivered");
    expect(nextStatus("delivered")).toBeNull();
    expect(nextStatus("cancelled")).toBeNull();
  });
  it("places a cancelled order outside the steps", () => {
    expect(stepOf("cancelled")).toBe(-1);
    expect(stepOf("baking")).toBe(2);
  });
});

describe("checking an order before it is sent", () => {
  const ok = { name: "Lan", phone: "0900000000", fulfilment: "delivery" as const, address: "1 Nguyen Dinh Chieu", district: "District 3", slot: "8:00 – 10:00", when: "2026-12-13", earliest: "2026-12-13" };
  it("accepts a complete delivery order", () => {
    expect(validateOrder(ok, rules, "required")).toEqual({});
  });
  it("asks for an address and a listed district only for a delivery", () => {
    const bad = validateOrder({ ...ok, address: "", district: "District 12" }, rules, "required");
    expect(Object.keys(bad).sort()).toEqual(["address", "district"]);
    expect(validateOrder({ ...ok, fulfilment: "pickup", address: "", district: "" }, rules, "required")).toEqual({});
  });
  it("refuses a day before the earliest and a missing name, phone or window", () => {
    const bad = validateOrder({ ...ok, name: " ", phone: "", slot: "", when: "2026-12-12" }, rules, "required");
    expect(Object.keys(bad).sort()).toEqual(["date", "name", "phone", "slot"]);
  });
});

describe("moving an order on", () => {
  it("marks a confirmed bank transfer as paid", () => {
    expect(advance({ status: "new", payment: "bank_transfer" })).toEqual({ status: "confirmed", paid: true });
  });
  it("leaves cash unpaid until it is delivered", () => {
    expect(advance({ status: "new", payment: "cash_on_delivery" })).toEqual({ status: "confirmed", paid: false });
    expect(advance({ status: "out_for_delivery", payment: "cash_on_delivery", paid: false })).toEqual({ status: "delivered", paid: true });
  });
  it("has nowhere to go from delivered or cancelled", () => {
    expect(advance({ status: "delivered", payment: "bank_transfer", paid: true })).toBeNull();
    expect(advance({ status: "cancelled", payment: "bank_transfer" })).toBeNull();
  });
});

describe("lists typed with commas", () => {
  it("trims each item and drops the empty ones", () => {
    expect(commaList(" District 1,District 3 , ,Phu Nhuan,")).toEqual(["District 1", "District 3", "Phu Nhuan"]);
  });
  it("is empty for nothing", () => {
    expect(commaList(undefined)).toEqual([]);
    expect(commaList("")).toEqual([]);
  });
});

describe("sizes and ratings", () => {
  const cake: Product = {
    id: "c", name: "Cake", category: "x", price: 420000, size_1: "Ø 15 cm · serves 6–8",
    size_2: "Ø 18 cm · serves 10–12", price_2: 560000,
  };
  it("reads a size's name, servings and price", () => {
    expect(sizesOf(cake)).toEqual([
      { label: "Ø 15 cm · serves 6–8", name: "Ø 15 cm", serves: "serves 6–8", price: 420000 },
      { label: "Ø 18 cm · serves 10–12", name: "Ø 18 cm", serves: "serves 10–12", price: 560000 },
    ]);
  });
  it("finds the from price", () => {
    expect(fromPrice(cake)).toBe(420000);
  });
  it("skips a size whose price is missing", () => {
    expect(sizesOf({ ...cake, price_2: undefined })).toHaveLength(1);
  });
  it("averages ratings to one decimal and counts them", () => {
    expect(ratingOf([{ rating: 5 }, { rating: 5 }, { rating: 4 }])).toEqual({ average: 4.7, count: 3 });
  });
  it("has no rating when nobody rated", () => {
    expect(ratingOf([])).toEqual({ average: 0, count: 0 });
  });
});
