import Link from "next/link";
import type { Game } from "@/db/schema";
import { formatRupiah } from "@/lib/format";
import { messages } from "@/lib/messages";
import { ConsoleSpine } from "./console-spine";

/** Looks like a game case on a shelf. The title link covers the whole card. */
export function GameCard({ game }: { game: Game }) {
  return (
    <article className="group relative flex min-h-32 overflow-hidden rounded-[10px] border border-divider bg-surface outline-offset-2 outline-(--focus) transition-colors duration-[120ms] hover:border-input-border has-focus-visible:outline-2">
      <ConsoleSpine console={game.console} />
      <div className="flex min-w-0 flex-1 flex-col px-4 py-3">
        <h2 className="font-semibold">
          <Link
            href={`/games/${game.id}`}
            className="outline-none! group-hover:underline after:absolute after:inset-0"
          >
            {game.title}
          </Link>
        </h2>
        <p className="text-sm text-muted">
          {game.genre}, {game.releaseYear}
        </p>
        <p className="text-sm text-muted">{game.publisher}</p>
        <p className="mt-auto flex items-baseline justify-between gap-3 pt-2">
          <span className="font-semibold tabular-nums">{formatRupiah(game.price)}</span>
          <span className="text-sm text-muted">{messages.game.stock(game.stock)}</span>
        </p>
      </div>
    </article>
  );
}
