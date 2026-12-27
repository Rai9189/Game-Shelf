import { describe, expect, it } from "vitest";
import { catalogHref, parseCatalogFilters } from "@/lib/catalog";

const defaults = { q: "", console: "", genre: "", sort: "title" } as const;

describe("parseCatalogFilters", () => {
  it("uses the defaults for an empty URL", () => {
    expect(parseCatalogFilters({})).toEqual(defaults);
  });

  it("reads every filter", () => {
    const filters = { q: "witcher", console: "PS4", genre: "RPG", sort: "price-asc" };
    expect(parseCatalogFilters(filters)).toEqual(filters);
  });

  it("ignores unknown values", () => {
    expect(parseCatalogFilters({ console: "PS9", genre: "x", sort: "random" })).toEqual(defaults);
  });

  it("uses the first of repeated values", () => {
    expect(parseCatalogFilters({ console: ["PS4", "PS5"] }).console).toBe("PS4");
  });

  it("tidies the search text and limits its length", () => {
    expect(parseCatalogFilters({ q: "  god   of war " }).q).toBe("god of war");
    expect(parseCatalogFilters({ q: "a".repeat(200) }).q).toHaveLength(100);
  });
});

describe("catalogHref", () => {
  it("leaves out default values", () => {
    expect(catalogHref(defaults)).toBe("/");
  });

  it("builds a URL that reads back to the same filters", () => {
    const filters = { q: "50% & more", console: "Xbox One", genre: "Action RPG", sort: "year-desc" } as const;
    const params = new URL(catalogHref(filters), "http://localhost").searchParams;
    expect(parseCatalogFilters(Object.fromEntries(params))).toEqual(filters);
  });
});
