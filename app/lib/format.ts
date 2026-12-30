// Dates are formatted in UTC so the server and the browser render the same text.

const LOCALE = "en-GB";
const CURRENCY = { style: "currency", currency: "EUR" } as const;

const money = new Intl.NumberFormat(LOCALE, CURRENCY);
const wholeMoney = new Intl.NumberFormat(LOCALE, {
  ...CURRENCY,
  maximumFractionDigits: 0,
});
const percent = new Intl.NumberFormat(LOCALE, {
  style: "percent",
  maximumFractionDigits: 0,
});
const number = new Intl.NumberFormat(LOCALE);
const shortDate = new Intl.DateTimeFormat(LOCALE, {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const fullDate = new Intl.DateTimeFormat(LOCALE, {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const month = new Intl.DateTimeFormat(LOCALE, {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export const formatMoney = (value: number) => money.format(value);
export const formatWholeMoney = (value: number) => wholeMoney.format(value);
export const formatPercent = (value: number) => percent.format(value);
export const formatNumber = (value: number) => number.format(value);
export const formatShortDate = (value: Date) => shortDate.format(value);
export const formatDate = (value: Date) => fullDate.format(value);
/** Formats a `YYYY-MM` month, such as "July 2026". */
export const formatMonth = (value: string) =>
  month.format(new Date(`${value}-01T00:00:00Z`));

export const pluralize = (count: number, singular: string, plural = `${singular}s`) =>
  `${formatNumber(count)} ${count === 1 ? singular : plural}`;

/** Formats a relative change with its sign, such as "+12%". */
export const formatChange = (value: number) =>
  `${value > 0 ? "+" : value < 0 ? "−" : ""}${formatPercent(Math.abs(value))}`;

/** Formats the days a material lasts, without false precision. */
export const formatDaysLeft = (days: number) =>
  days < 1 ? "Less than a day" : pluralize(Math.floor(days), "day");

/** Formats a period given by its start and exclusive end. */
export function formatRange(start: Date, end: Date): string {
  const last = new Date(end.getTime() - 1);
  const from = formatShortDate(start);
  const to = formatShortDate(last);
  return from === to || last.getTime() - start.getTime() <= 24 * 60 * 60 * 1000
    ? to
    : `${from} to ${to}`;
}
