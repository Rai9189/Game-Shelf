export const HISTORY_FILTERS = ["all", "bought", "sold"] as const;
export type HistoryFilter = (typeof HISTORY_FILTERS)[number];

/** Older transactions stay in the database but are not listed. */
export const HISTORY_LIMIT = 100;

/** Reads the history URL. Unknown values show everything instead of causing an error. */
export function parseHistoryFilter(type: string | string[] | undefined): HistoryFilter {
  const value = Array.isArray(type) ? type[0] : type;
  return HISTORY_FILTERS.find((item) => item === value) ?? "all";
}

export function historyHref(filter: HistoryFilter): string {
  return filter === "all" ? "/transactions" : `/transactions?type=${filter}`;
}
