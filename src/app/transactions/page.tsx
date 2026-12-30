import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { TransactionList } from "@/components/transaction-list";
import { listTransactions } from "@/db/queries";
import { db } from "@/db/store";
import {
  HISTORY_FILTERS,
  HISTORY_LIMIT,
  historyHref,
  parseHistoryFilter,
  type HistoryFilter,
} from "@/lib/history";
import { messages } from "@/lib/messages";

type Props = PageProps<"/transactions">;

const text = messages.history;

export const metadata: Metadata = { title: messages.nav.history };

export default function HistoryPage({ searchParams }: Props) {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-[28px] font-semibold">{messages.nav.history}</h1>
      <p className="mb-4 text-muted">{text.description}</p>
      <Suspense fallback={<HistorySkeleton />}>
        <History searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function History({ searchParams }: Pick<Props, "searchParams">) {
  const filter = parseHistoryFilter((await searchParams).type);
  // One extra row tells whether older transactions were left out.
  const found = await listTransactions(db, filter, HISTORY_LIMIT + 1);
  const transactions = found.slice(0, HISTORY_LIMIT);
  return (
    <>
      <FilterLinks current={filter} />
      {transactions.length > 0 ? (
        <TransactionList transactions={transactions} />
      ) : (
        <div className="py-10 text-center">
          <p>{text.empty[filter]}</p>
          <Link href="/" className="inline-flex min-h-11 items-center underline">
            {text.browse}
          </Link>
        </div>
      )}
      {found.length > HISTORY_LIMIT && (
        <p className="mt-3 text-muted">{text.limited(HISTORY_LIMIT)}</p>
      )}
    </>
  );
}

function FilterLinks({ current }: { current?: HistoryFilter }) {
  return (
    <nav aria-label={text.filter} className="mb-4 flex gap-2">
      {HISTORY_FILTERS.map((filter) => (
        <Link
          key={filter}
          href={historyHref(filter)}
          replace
          scroll={false}
          aria-current={filter === current ? "page" : undefined}
          className="inline-flex min-h-11 items-center rounded-[10px] border border-transparent px-4 hover:underline aria-[current]:border-input-border aria-[current]:bg-surface aria-[current]:font-semibold"
        >
          {text.filters[filter]}
        </Link>
      ))}
    </nav>
  );
}

function HistorySkeleton() {
  return (
    <>
      <p className="sr-only">{text.loading}</p>
      <FilterLinks />
      <div aria-hidden="true" className="h-96 rounded-[10px] border border-divider bg-surface" />
    </>
  );
}
