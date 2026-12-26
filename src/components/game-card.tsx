import type { Game } from "@/db/schema";
import type { CONSOLES } from "@/lib/constants";
import { formatRupiah } from "@/lib/format";
import { messages } from "@/lib/messages";

type Console = (typeof CONSOLES)[number];

// White text on every color meets WCAG AA contrast.
const SPINE_COLORS: Record<Console, string> = {
  PS2: "bg-[#3b3f8f]",
  PS3: "bg-[#4a4a4a]",
  PS4: "bg-[#00509e]",
  PS5: "bg-[#0b6480]",
  "Xbox One": "bg-[#107c10]",
  "Nintendo Switch": "bg-[#c4001a]",
  PC: "bg-[#6b4e9b]",
};

type GameCardProps = {
  game: Pick<Game, "title" | "genre" | "publisher" | "releaseYear" | "price" | "stock"> & {
    console: Console;
  };
};

/** Looks like a game case on a shelf: the console is written on its spine. */
export function GameCard({ game }: GameCardProps) {
  const stock = game.stock > 0 ? messages.game.inStock(game.stock) : messages.game.soldOut;
  return (
    <article className="flex min-h-32 overflow-hidden rounded-[10px] border border-divider bg-surface">
      <p
        className={`grid w-9 shrink-0 place-items-center text-[13px] font-semibold text-white ${SPINE_COLORS[game.console]}`}
      >
        <span className="rotate-180 whitespace-nowrap [writing-mode:vertical-rl]">{game.console}</span>
      </p>
      <div className="flex min-w-0 flex-1 flex-col px-4 py-3">
        <h2 className="font-semibold">{game.title}</h2>
        <p className="text-sm text-muted">
          {game.genre}, {game.releaseYear}
        </p>
        <p className="text-sm text-muted">{game.publisher}</p>
        <p className="mt-auto flex items-baseline justify-between gap-3 pt-2">
          <span className="font-semibold tabular-nums">{formatRupiah(game.price)}</span>
          <span className="text-sm text-muted">{stock}</span>
        </p>
      </div>
    </article>
  );
}
