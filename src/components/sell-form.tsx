"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { previewSale, sellGame, type SaleInput, type SalePreview } from "@/app/actions";
import { CONSOLES, GENRES, MAX_OFFER_PRICE } from "@/lib/constants";
import { formatRupiah, parseRupiah } from "@/lib/format";
import { messages } from "@/lib/messages";
import { calculateResalePrice } from "@/lib/store-rules";
import { ConsoleSpine } from "./console-spine";
import { inputStyle, primaryButtonStyle } from "./styles";

const text = messages.sell;

type Field = keyof SaleInput;

type State = {
  values: SaleInput;
  errors: Partial<SaleInput>;
  /** A problem that does not belong to one field. */
  message?: string;
  preview?: SalePreview;
  sold?: { gameId: number; amount: number };
};

const EMPTY: State = {
  values: { title: "", console: "", genre: "", publisher: "", releaseYear: "", offerPrice: "" },
  errors: {},
};

/** Three steps on one page: fill in the game, check the summary, see the result. */
export function SellForm() {
  const router = useRouter();
  const [state, setState] = useState(EMPTY);
  const [isPending, startTransition] = useTransition();
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldFocus = useRef(false);

  // Next.js keeps visited pages in memory. A draft may stay, a finished sale may not.
  useLayoutEffect(() => {
    return () => setState((current) => (current.sold ? EMPTY : current));
  }, []);

  // Each step replaces what had focus, so focus moves to the part that needs attention.
  useEffect(() => {
    if (!shouldFocus.current) return;
    shouldFocus.current = false;
    const container = containerRef.current;
    const target =
      container?.querySelector<HTMLElement>("[aria-invalid=true]") ??
      container?.querySelector<HTMLElement>("[data-focus]");
    target?.focus();
  }, [state]);

  function show(change: Partial<State>) {
    shouldFocus.current = true;
    setState((current) => ({ ...current, errors: {}, message: undefined, ...change }));
  }

  function review() {
    startTransition(async () => {
      const result = await previewSale(state.values).catch(() => null);
      startTransition(() => {
        if (!result) show({ message: text.unexpected });
        else if (result.ok) show({ preview: result.preview });
        else show({ errors: result.errors, message: result.message });
      });
    });
  }

  function confirm() {
    startTransition(async () => {
      const result = await sellGame(state.values).catch(() => null);
      startTransition(() => {
        if (!result) show({ message: text.unexpected });
        else if (!result.ok) {
          show({ errors: result.errors, message: result.message, preview: result.message ? state.preview : undefined });
        } else {
          show({ sold: { gameId: result.gameId, amount: result.amount } });
          // Catalog pages kept in memory would still show the old stock.
          router.refresh();
        }
      });
    });
  }

  const { values, errors, message, preview, sold } = state;
  const headingStyle = "mb-4 text-[28px] font-semibold";
  const boxStyle = "rounded-[10px] border border-divider bg-surface";

  if (sold) {
    return (
      <div ref={containerRef}>
        <h1 className={headingStyle}>{messages.nav.sell}</h1>
        <div className={`${boxStyle} px-4 py-5 sm:px-6`}>
          <div data-focus tabIndex={-1} className="outline-none!">
            <p className="font-semibold">{text.complete}</p>
            <p className="tabular-nums">{text.received(formatRupiah(sold.amount))}</p>
          </div>
          <div className="mt-1 flex flex-wrap gap-x-6">
            <Link
              href={`/games/${sold.gameId}`}
              className="inline-flex min-h-11 items-center underline"
            >
              {text.view}
            </Link>
            <button
              type="button"
              onClick={() => {
                shouldFocus.current = true;
                setState(EMPTY);
              }}
              className="min-h-11 cursor-pointer underline"
            >
              {text.another}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (preview) {
    return (
      <div ref={containerRef}>
        <h1 data-focus tabIndex={-1} className={`${headingStyle} outline-none!`}>
          {text.check}
        </h1>
        <article className={`${boxStyle} flex overflow-hidden`}>
          <ConsoleSpine console={preview.console} />
          <div className="min-w-0 flex-1 px-4 py-5 sm:px-6">
            <h2 className="text-xl font-semibold wrap-anywhere">{preview.title}</h2>
            <p className="text-muted">
              {preview.genre}, {preview.releaseYear}
            </p>
            <p className="text-muted wrap-anywhere">{preview.publisher}</p>
            <dl className="mt-5 grid max-w-80 grid-cols-[1fr_auto] gap-x-6 gap-y-2 tabular-nums">
              <dt className="text-muted">{text.youReceive}</dt>
              <dd className="text-right font-semibold">{formatRupiah(preview.offerPrice)}</dd>
              <dt className="text-muted">{text.storePrice}</dt>
              <dd className="text-right">{formatRupiah(preview.storePrice)}</dd>
            </dl>
            {preview.isKnown && <p className="mt-3">{text.known}</p>}
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
              <button
                type="button"
                onClick={confirm}
                disabled={isPending}
                className={primaryButtonStyle}
              >
                {text.confirm}
              </button>
              <button
                type="button"
                onClick={() => show({ preview: undefined })}
                disabled={isPending}
                className="min-h-11 cursor-pointer underline disabled:cursor-default disabled:opacity-60"
              >
                {text.edit}
              </button>
            </div>
            {message && (
              <p role="alert" className="mt-2 text-danger">
                {message}
              </p>
            )}
          </div>
        </article>
      </div>
    );
  }

  const field = (name: Field) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (value: string) =>
      setState((current) => ({ ...current, values: { ...current.values, [name]: value } })),
  });
  const offer = parseRupiah(values.offerPrice);
  const isOfferValid = offer !== null && offer > 0 && offer <= MAX_OFFER_PRICE;

  return (
    <div ref={containerRef}>
      <h1 className={headingStyle}>{messages.nav.sell}</h1>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (!isPending) review();
        }}
        className={`${boxStyle} grid gap-4 px-4 py-5 sm:grid-cols-2 sm:px-6`}
      >
        <FormField label={text.title} wide autoFocusTarget {...field("title")} />
        <FormField label={text.console} options={CONSOLES} {...field("console")} />
        <FormField label={text.genre} options={GENRES} {...field("genre")} />
        <FormField label={text.publisher} {...field("publisher")} />
        <FormField label={text.releaseYear} numeric {...field("releaseYear")} />
        <FormField
          label={text.price}
          wide
          numeric
          // The space is always reserved, so the button does not move while typing.
          hint={
            <span className="block min-h-12 sm:min-h-6">
              {isOfferValid && text.estimate(formatRupiah(calculateResalePrice(offer)))}
            </span>
          }
          {...field("offerPrice")}
        />
        <div className="sm:col-span-2">
          <button disabled={isPending} className={primaryButtonStyle}>
            {text.continue}
          </button>
          {message && (
            <p role="alert" className="mt-2 text-danger">
              {message}
            </p>
          )}
        </div>
      </form>
    </div>
  );
}

type FormFieldProps = {
  label: string;
  name: Field;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: ReactNode;
  options?: readonly string[];
  numeric?: boolean;
  wide?: boolean;
  /** Receives focus when the form appears again. */
  autoFocusTarget?: boolean;
};

function FormField({
  label,
  name,
  value,
  onChange,
  error,
  hint,
  options,
  numeric,
  wide,
  autoFocusTarget,
}: FormFieldProps) {
  const id = useId();
  const shared = {
    id,
    name,
    value,
    "aria-invalid": Boolean(error),
    "aria-describedby": error || hint ? `${id}-note` : undefined,
    "data-focus": autoFocusTarget || undefined,
    className: `${inputStyle} mt-1`,
  };
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      {options ? (
        <select {...shared} onChange={(event) => onChange(event.target.value)}>
          <option value="">{text.choose}</option>
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      ) : (
        <input
          {...shared}
          autoComplete="off"
          inputMode={numeric ? "numeric" : undefined}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      {(error || hint) && (
        <div id={`${id}-note`} className={`mt-1 ${error ? "text-danger" : "text-muted"}`}>
          {error ?? hint}
        </div>
      )}
    </div>
  );
}
