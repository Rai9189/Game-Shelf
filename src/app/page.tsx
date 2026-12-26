import { GameCard } from "@/components/game-card";
import { messages } from "@/lib/messages";

// Samples for trying the theme. The catalog page will read games from the database.
const SAMPLE_GAMES = [
  { title: "The Witcher 3", console: "PS4", genre: "RPG", publisher: "CD Projekt", releaseYear: 2015, price: 300_000, stock: 1 },
  { title: "The Witcher 3", console: "Xbox One", genre: "RPG", publisher: "CD Projekt", releaseYear: 2015, price: 300_000, stock: 1 },
  { title: "Hades", console: "Nintendo Switch", genre: "Roguelike", publisher: "Supergiant Games", releaseYear: 2020, price: 250_000, stock: 1 },
  { title: "God of War", console: "PS4", genre: "Action", publisher: "Sony", releaseYear: 2018, price: 400_000, stock: 1 },
  { title: "Persona 5 Royal", console: "PS4", genre: "RPG", publisher: "Atlus", releaseYear: 2019, price: 600_000, stock: 0 },
  { title: "The Legend of Zelda: Breath of the Wild", console: "Nintendo Switch", genre: "Adventure", publisher: "Nintendo", releaseYear: 2017, price: 350_000, stock: 1 },
] as const;

export default function Home() {
  const { nav, preview } = messages;
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-[28px] font-semibold">{nav.catalog}</h1>
      <p className="mt-1 text-muted">{preview.note}</p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SAMPLE_GAMES.map((game) => (
          <li key={`${game.title} ${game.console}`} className="grid">
            <GameCard game={game} />
          </li>
        ))}
      </ul>
      <section className="mt-10">
        <h2 className="font-semibold">{preview.samplesTitle}</h2>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <button
            type="button"
            className="min-h-11 rounded-[10px] border border-accent-border bg-accent px-7 font-semibold text-on-accent transition-colors duration-[120ms] hover:bg-accent-hover"
          >
            {preview.buy}
          </button>
          <p className="text-danger">{preview.error}</p>
        </div>
      </section>
    </main>
  );
}
