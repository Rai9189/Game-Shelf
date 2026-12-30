import { describe, expect, it } from "vitest";
import { HISTORY_FILTERS, historyHref, parseHistoryFilter } from "@/lib/history";

describe("parseHistoryFilter", () => {
  it.each([undefined, "", "BUY", "other"])("shows everything for %j", (type) => {
    expect(parseHistoryFilter(type)).toBe("all");
  });

  it("uses the first of repeated values", () => {
    expect(parseHistoryFilter(["sold", "bought"])).toBe("sold");
  });
});

describe("historyHref", () => {
  it.each(HISTORY_FILTERS)("builds a URL that reads back to %s", (filter) => {
    const params = new URL(historyHref(filter), "http://localhost").searchParams;
    expect(parseHistoryFilter(params.get("type") ?? undefined)).toBe(filter);
  });
});
