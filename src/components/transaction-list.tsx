import Link from "next/link";
import type { Transaction } from "@/db/schema";
import { formatDateTime, formatRupiah } from "@/lib/format";
import { messages } from "@/lib/messages";

const text = messages.history;
const boxStyle = "rounded-[10px] border border-divider bg-surface";

type Props = { transactions: Transaction[] };

/** A table needs more width than a phone has, so phones get a list. Only one is ever shown. */
export function TransactionList({ transactions }: Props) {
  return (
    <>
      <TransactionTable transactions={transactions} />
      <ul className={`${boxStyle} divide-y divide-divider sm:hidden`}>
        {transactions.map((item) => (
          <li
            key={item.id}
            className="relative px-4 py-3 -outline-offset-2 outline-(--focus) has-focus-visible:outline-2"
          >
            <div className="flex items-baseline justify-between gap-3">
              <Link
                href={`/games/${item.gameId}`}
                className="min-w-0 font-semibold wrap-anywhere underline outline-none! after:absolute after:inset-0"
              >
                {item.gameTitle}
              </Link>
              <span className="shrink-0 font-semibold tabular-nums">
                {formatRupiah(item.amount)}
              </span>
            </div>
            <p className="text-sm text-muted">
              {text.types[item.type]}, {item.gameConsole}
            </p>
            <p className="text-sm text-muted tabular-nums">
              <TransactionTime date={item.createdAt} />
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}

function TransactionTable({ transactions }: Props) {
  return (
    <div className={`${boxStyle} hidden sm:block`}>
      <table className="w-full text-left">
        <thead>
          <tr className="text-sm text-muted *:px-4 *:py-3 *:font-semibold">
            <th scope="col">{text.date}</th>
            <th scope="col">{text.type}</th>
            <th scope="col">{text.game}</th>
            <th scope="col">{text.console}</th>
            <th scope="col" className="text-right">
              {text.amount}
            </th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((item) => (
            <tr key={item.id} className="border-t border-divider *:px-4">
              <td className="whitespace-nowrap text-muted tabular-nums">
                <TransactionTime date={item.createdAt} />
              </td>
              <td>{text.types[item.type]}</td>
              <td>
                <Link
                  href={`/games/${item.gameId}`}
                  className="inline-flex min-h-11 items-center py-2 font-semibold wrap-anywhere underline"
                >
                  {item.gameTitle}
                </Link>
              </td>
              <td className="whitespace-nowrap">{item.gameConsole}</td>
              <td className="text-right whitespace-nowrap tabular-nums">
                {formatRupiah(item.amount)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TransactionTime({ date }: { date: Date }) {
  return <time dateTime={date.toISOString()}>{formatDateTime(date)}</time>;
}
