import { CONSOLES, GENRES } from "./constants";

export const SORTS = ["title", "price-asc", "price-desc", "year-desc"] as const;
export const MAX_SEARCH_LENGTH = 100;

export type CatalogFilters = {
  q: string;
  console: (typeof CONSOLES)[number] | "";
  genre: (typeof GENRES)[number] | "";
  sort: (typeof SORTS)[number];
};

type SearchParams = Record<string, string | string[] | undefined>;

/** Reads the catalog URL. Unknown values are ignored instead of causing an error. */
export function parseCatalogFilters(params: SearchParams): CatalogFilters {
  const read = (key: string) => {
    const value = params[key];
    return (Array.isArray(value) ? value[0] : value) ?? "";
  };
  return {
    q: normalizeSearch(read("q")),
    console: CONSOLES.find((item) => item === read("console")) ?? "",
    genre: GENRES.find((item) => item === read("genre")) ?? "",
    sort: SORTS.find((item) => item === read("sort")) ?? "title",
  };
}

/** Builds the catalog URL, leaving out everything that has its default value. */
export function catalogHref(filters: CatalogFilters): string {
  const params = new URLSearchParams();
  const q = normalizeSearch(filters.q);
  if (q) params.set("q", q);
  if (filters.console) params.set("console", filters.console);
  if (filters.genre) params.set("genre", filters.genre);
  if (filters.sort !== "title") params.set("sort", filters.sort);
  return params.size > 0 ? `/?${params}` : "/";
}

function normalizeSearch(text: string): string {
  return text.trim().replace(/\s+/g, " ").slice(0, MAX_SEARCH_LENGTH).trim();
}
