import { cn } from "cn";
import { CalendarDays, Gift, Package, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/** The app's logo, without its name. */
export function Logo() {
  const layer =
    "M6.415 14.45 2 16.5q-2 1 0 2L16 25q2 1 4 0l14-6.5q2-1 0-2l-4.415-2.05L20 18.9q-2 1-4 0Z";
  return (
    <svg aria-hidden viewBox="0 0 36 36" className="size-8 shrink-0 fill-chart-1">
      <path d="M2 8 16 1.5q2-1 4 0L34 8q2 1 0 2L20 16.5q-2 1-4 0L2 10q-2-1 0-2Z" />
      <path d={layer} opacity=".8" />
      <path d={layer} opacity=".75" transform="translate(0 8.5)" />
    </svg>
  );
}

/** The notebook and pencil at the end of the menu. */
export function StationerySketch({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 184 144"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("fill-none stroke-current text-secondary-foreground", className)}
    >
      <path fill="var(--muted)" stroke="none" d="M28 115C-5 85 17 51 46 50S91 7 125 23s58 67 34 93c-24 26-108 19-131-1" />
      <path opacity=".65" strokeDasharray="3 4" d="M1 82c28-60 61-19 29-19-20 0-4-60 48-38M150 123q13 6 33-13" />
      <g transform="rotate(-15 80 74)">
        <rect x="51" y="33" width="68" height="91" rx="5" fill="var(--secondary)" />
        <rect x="50" y="29" width="68" height="91" rx="5" fill="var(--card)" />
        <rect x="46" y="25" width="68" height="91" rx="5" fill="var(--secondary)" />
        <path d="M56 26v89M42 35h8m-8 9h8m-8 9h8m-8 9h8m-8 9h8m-8 9h8m-8 9h8m-8 9h8m-8 9h8" />
        <rect x="66" y="45" width="37" height="22" rx="2" fill="var(--card)" />
        <path d="M73 53h23m-17 6h11M103 115v12l-4-3-4 3v-12" fill="currentColor" />
      </g>
      <g transform="rotate(29 139 78)">
        <path d="M134 39q0-4 4-4h3q4 0 4 4v66l-5.5 15-5.5-15z" fill="var(--card)" />
        <path d="M134 45h11v60h-11z" fill="var(--secondary)" />
        <path d="M134 49h11m-5 0v55m-2 10h3" />
      </g>
      <path d="M106 4q0 10 9 10-9 0-9 10 0-10-9-10 9 0 9-10ZM23 93v12m-6-6h12m121-70V19m-5 5h10M158 90q0 8 7 8-7 0-7 8 0-8-7-8 7 0 7-8Z" />
    </svg>
  );
}

const NOTEBOOK = (
  <g transform="rotate(-13 20 20)">
    <rect x="10" y="6" width="22" height="30" rx="3" fill="var(--ink-binding)" />
    <rect x="10" y="6" width="21" height="29" rx="3" fill="var(--ink-page)" />
    <rect x="9" y="4" width="22" height="29" rx="2" fill="var(--ink-cover)" />
    <path stroke="var(--ink-binding)" strokeWidth="1.8" d="M8 9h4m-4 5h4m-4 5h4m-4 5h4m-4 5h4" />
    <path fill="var(--ink-page)" d="M15 10h12v7H15z" />
    <path stroke="var(--ink-binding)" d="M17 13h8m-6 2h4" />
  </g>
);

const CARDS = (
  <>
    <g transform="rotate(-12 20 20)">
      <path d="M4 10h28v21H4z" fill="var(--ink-cover)" />
      <path d="m4 10 14 12 14-12" fill="var(--ink-fold)" />
    </g>
    <g transform="rotate(9 20 20)">
      <path d="M8 10h29v21H8z" fill="var(--ink-page)" stroke="var(--ink-fold)" strokeWidth="1.8" />
      <path d="M10 12h25v17H10z" fill="var(--ink-sky)" />
      <circle cx="27" cy="17" r="3" fill="var(--ink-page)" />
      <path d="M10 29v-7q6-7 14 0t11 1v6" fill="var(--ink-hill)" />
      <path d="M10 29q19-12 25-8v8" fill="var(--ink-tape)" />
    </g>
  </>
);

const DRAWINGS: [RegExp, ReactNode][] = [
  [/notebook|journal|planner/i, NOTEBOOK],
  [/card|invitation|wedding/i, CARDS],
];
const ICONS: [RegExp, LucideIcon][] = [
  [/gift/i, Gift],
  [/calendar/i, CalendarDays],
];

/** A small drawing for the kind of product its name suggests, not a photo of it. */
export function ProductIcon({ name }: { name: string }) {
  const matching = <T,>(options: [RegExp, T][]) =>
    options.find(([pattern]) => pattern.test(name))?.[1];
  const drawing = matching(DRAWINGS);
  const Icon = matching(ICONS) ?? Package;

  return (
    <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-secondary-foreground">
      {drawing ? (
        <svg viewBox="0 0 40 40" className="size-9 fill-none">
          {drawing}
        </svg>
      ) : (
        <Icon size={20} strokeWidth={1.8} />
      )}
    </span>
  );
}
