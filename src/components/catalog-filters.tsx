"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { catalogHref, MAX_SEARCH_LENGTH, SORTS, type CatalogFilters } from "@/lib/catalog";
import { CONSOLES, GENRES } from "@/lib/constants";
import { messages } from "@/lib/messages";

const SEARCH_DELAY_MS = 300;
const RESULT_COUNT_ID = "result-count";
const fieldStyle =
  "mt-1 block min-h-11 w-full rounded-[10px] border border-input-border bg-surface px-3 text-base font-normal text-text";

const text = messages.catalog;

/** The URL holds the filters. Local state only keeps typing responsive. */
export function CatalogFiltersForm({ filters }: { filters: CatalogFilters }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const urlHref = catalogHref(filters);
  const [values, setValues] = useState(filters);
  const [requestedHref, setRequestedHref] = useState(urlHref);
  const [seenHref, setSeenHref] = useState(urlHref);

  // The URL changed. Follow it, unless this form asked for the change.
  if (!isPending && urlHref !== seenHref) {
    setSeenHref(urlHref);
    if (urlHref !== requestedHref) {
      setRequestedHref(urlHref);
      setValues(filters);
    }
  }

  function apply(next: CatalogFilters) {
    const href = catalogHref(next);
    if (href === requestedHref) return;
    setRequestedHref(href);
    startTransition(() => router.replace(href, { scroll: false }));
  }

  function choose(change: Partial<CatalogFilters>) {
    const next = { ...values, ...change };
    setValues(next);
    apply(next);
  }

  useEffect(() => {
    const href = catalogHref(values);
    if (href === requestedHref) return;
    const timer = setTimeout(() => {
      setRequestedHref(href);
      startTransition(() => router.replace(href, { scroll: false }));
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [values, requestedHref, router]);

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        apply(values);
      }}
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-[minmax(0,1fr)_repeat(3,11rem)]"
    >
      <label className="col-span-full text-sm font-semibold lg:col-span-1">
        {text.search}
        <input
          type="search"
          name="q"
          value={values.q}
          maxLength={MAX_SEARCH_LENGTH}
          autoComplete="off"
          onChange={(event) => setValues({ ...values, q: event.target.value })}
          className={fieldStyle}
        />
      </label>
      <label className="text-sm font-semibold">
        {text.console}
        <select
          name="console"
          value={values.console}
          onChange={(event) => choose({ console: event.target.value as CatalogFilters["console"] })}
          className={fieldStyle}
        >
          <option value="">{text.all}</option>
          {CONSOLES.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </label>
      <label className="text-sm font-semibold">
        {text.genre}
        <select
          name="genre"
          value={values.genre}
          onChange={(event) => choose({ genre: event.target.value as CatalogFilters["genre"] })}
          className={fieldStyle}
        >
          <option value="">{text.all}</option>
          {GENRES.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </label>
      <label className="col-span-2 text-sm font-semibold sm:col-span-1">
        {text.sort}
        <select
          name="sort"
          value={values.sort}
          onChange={(event) => choose({ sort: event.target.value as CatalogFilters["sort"] })}
          className={fieldStyle}
        >
          {SORTS.map((item) => (
            <option key={item} value={item}>
              {text.sorts[item]}
            </option>
          ))}
        </select>
      </label>
    </form>
  );
}

/** Announced by screen readers whenever the number of results changes. */
export function ResultCount({ count }: { count: number }) {
  return (
    <p id={RESULT_COUNT_ID} role="status" tabIndex={-1} className="text-muted">
      {text.count(count)}
    </p>
  );
}

export function ClearFiltersLink({ filters }: { filters: CatalogFilters }) {
  return (
    <Link
      href={catalogHref({ q: "", console: "", genre: "", sort: filters.sort })}
      replace
      scroll={false}
      // The link disappears after use, so keyboard focus moves to the result count.
      onClick={() => document.getElementById(RESULT_COUNT_ID)?.focus()}
      className="inline-flex min-h-11 items-center underline"
    >
      {text.clear}
    </Link>
  );
}
