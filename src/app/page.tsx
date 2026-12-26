import { Suspense } from "react";
import {
  CatalogFiltersForm,
  ClearFiltersLink,
  ResultCount,
} from "@/components/catalog-filters";
import { GameCard } from "@/components/game-card";
import { listGames } from "@/db/queries";
import { db } from "@/db/store";
import { parseCatalogFilters } from "@/lib/catalog";
import { messages } from "@/lib/messages";

const gridStyle = "mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-3";

export default function CatalogPage({ searchParams }: PageProps<"/">) {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-4 text-[28px] font-semibold">{messages.nav.catalog}</h1>
      <Suspense fallback={<CatalogSkeleton />}>
        <Catalog searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Catalog({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const filters = parseCatalogFilters(await searchParams);
  const games = await listGames(db, filters);
  const isFiltered = Boolean(filters.q || filters.console || filters.genre);
  return (
    <>
      <CatalogFiltersForm filters={filters} />
      <div className="mt-4 flex min-h-11 items-center justify-between gap-3">
        <ResultCount count={games.length} />
        {isFiltered && games.length > 0 && <ClearFiltersLink filters={filters} />}
      </div>
      {games.length > 0 ? (
        <ul className={gridStyle}>
          {games.map((game) => (
            <li key={game.id} className="grid">
              <GameCard game={game} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="py-10 text-center">
          <p>{messages.catalog.empty}</p>
          {isFiltered && <ClearFiltersLink filters={filters} />}
        </div>
      )}
    </>
  );
}

/** Same sizes as the real content, so nothing jumps when the games arrive. */
function CatalogSkeleton() {
  return (
    <>
      <p className="sr-only">{messages.catalog.loading}</p>
      <div aria-hidden="true">
        <div className="h-[228px] rounded-[10px] border border-divider sm:h-[148px] lg:h-[68px]" />
        <div className="mt-4 h-11" />
        <div className={gridStyle}>
          {Array.from({ length: 9 }, (_, index) => (
            <div key={index} className="h-32 rounded-[10px] border border-divider bg-surface" />
          ))}
        </div>
      </div>
    </>
  );
}
