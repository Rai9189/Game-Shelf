import type { Game } from "@/db/schema";

// White text on every color meets WCAG AA contrast.
const SPINE_COLORS: Record<Game["console"], string> = {
  PS2: "bg-[#3b3f8f]",
  PS3: "bg-[#4a4a4a]",
  PS4: "bg-[#00509e]",
  PS5: "bg-[#0b6480]",
  "Xbox One": "bg-[#107c10]",
  "Nintendo Switch": "bg-[#c4001a]",
  PC: "bg-[#6b4e9b]",
};

/** The spine of a game case, with the console written on it. */
export function ConsoleSpine({ console }: Pick<Game, "console">) {
  return (
    <p
      className={`grid w-9 shrink-0 place-items-center text-[13px] font-semibold text-white ${SPINE_COLORS[console]}`}
    >
      <span className="rotate-180 whitespace-nowrap [writing-mode:vertical-rl]">{console}</span>
    </p>
  );
}
