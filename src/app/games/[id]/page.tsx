import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import { BackToCatalog } from "@/components/back-to-catalog";
import { BuyForm } from "@/components/buy-form";
import { ConsoleSpine } from "@/components/console-spine";
import { getGame } from "@/db/queries";
import { db } from "@/db/store";
import { formatRupiah } from "@/lib/format";
import { messages } from "@/lib/messages";
import { gameIdField } from "@/lib/validation";

type Props = PageProps<"/games/[id]">;

const text = messages.game;

/** Shared by the page and its metadata, so the game is read once per request. */
const loadGame = cache(async (id: string) => {
  const parsed = gameIdField.safeParse(id);
  return parsed.success ? getGame(db, parsed.data) : undefined;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const game = await loadGame((await params).id);
  return { title: game ? `${game.title} (${game.console})` : messages.notFound.title };
}

export default function GamePage({ params }: Props) {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <BackToCatalog />
      <Suspense fallback={<GameSkeleton />}>
        <GameDetails params={params} />
      </Suspense>
    </main>
  );
}

async function GameDetails({ params }: Pick<Props, "params">) {
  const game = await loadGame((await params).id);
  if (!game) notFound();

  const details = [
    [text.console, game.console],
    [text.genre, game.genre],
    [text.publisher, game.publisher],
    [text.released, game.releaseYear],
  ];
  return (
    <article className="mt-2 flex overflow-hidden rounded-[10px] border border-divider bg-surface">
      <ConsoleSpine console={game.console} />
      <div className="min-w-0 flex-1 px-4 py-5 sm:px-6">
        <h1 className="text-2xl font-semibold wrap-anywhere">{game.title}</h1>
        <p className="mt-2 text-2xl font-semibold tabular-nums">{formatRupiah(game.price)}</p>
        <p className="text-muted">{text.stock(game.stock)}</p>
        <dl className="mt-5 grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2">
          {details.map(([label, value]) => (
            <div key={label} className="col-span-2 grid grid-cols-subgrid">
              <dt className="text-muted">{label}</dt>
              <dd className="wrap-anywhere">{value}</dd>
            </div>
          ))}
        </dl>
        <BuyForm game={{ id: game.id, price: game.price, stock: game.stock }} />
      </div>
    </article>
  );
}

function GameSkeleton() {
  return (
    <>
      <p className="sr-only">{text.loading}</p>
      <div
        aria-hidden="true"
        className="mt-2 h-[391px] rounded-[10px] border border-divider bg-surface"
      />
    </>
  );
}
