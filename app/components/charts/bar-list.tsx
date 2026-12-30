import { ProductIcon } from "~/components/icon";
import { Text } from "~/components/text";
import { TruncatedText } from "~/components/truncated-text";
import { CardContent } from "~/components/ui/card";
import { Progress } from "~/components/ui/progress";

export interface BarItem {
  id: string;
  name: string;
  detail?: string;
  /** Null when the value is unknown, which is not the same as zero. */
  value: number | null;
  to?: string;
}

/** Ranked horizontal bars. The numbers are text, so it is its own table. */
export function BarList({
  label,
  items,
  formatValue,
  showProductIcons = false,
}: {
  label: string;
  items: BarItem[];
  formatValue: (value: number) => string;
  showProductIcons?: boolean;
}) {
  const max = Math.max(1, ...items.map(({ value }) => value ?? 0));

  return (
    <CardContent>
      <ol
        aria-label={label}
        className="grid grid-cols-[minmax(0,1fr)_24%_auto] gap-x-4 gap-y-3"
      >
        {items.map(({ id, name, detail, value, to }) => (
          <li key={id} className="col-span-full grid min-h-9 grid-cols-subgrid items-center">
            <span className="flex min-w-0 items-center gap-3 font-medium">
              {showProductIcons && <ProductIcon />}
              <span className="min-w-0">
                <TruncatedText link={to ? { to, variant: "link-subtle" } : undefined}>
                  {name}
                </TruncatedText>
                {detail && <Text variant="detail">{detail}</Text>}
              </span>
            </span>
            <Progress aria-hidden value={(Math.max(0, value ?? 0) / max) * 100} />
            <Text variant={value === null ? "muted" : "strong"} className="text-right whitespace-nowrap">
              {value === null ? "Unknown" : formatValue(value)}
            </Text>
          </li>
        ))}
      </ol>
    </CardContent>
  );
}
