/** Three game cases on a shelf. The same shapes are used in src/app/icon.svg. */
export function Logo() {
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent text-on-accent">
      <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" className="size-7">
        <rect x="4" y="5" width="6" height="19" rx="1" />
        <rect x="12" y="9" width="5" height="15" rx="1" />
        <rect x="21" y="6.2" width="5" height="18" rx="1" transform="rotate(-14 23.5 15)" />
        <rect x="2" y="25.5" width="28" height="3" rx="1" />
      </svg>
    </span>
  );
}
