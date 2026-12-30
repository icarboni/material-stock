import * as Dialog from "@radix-ui/react-dialog";
import { Search } from "lucide-react";
import { useEffect, useMemo, useState, type KeyboardEvent } from "react";
import { useFetcher, useNavigate } from "react-router";
import type { SearchEntry } from "~/.server/material-stock/application/search/search-index-builder";
import { productPath, stockPath } from "~/lib/paths";
import { findMatches, type SearchResult } from "~/lib/quick-search";
import { cn } from "~/lib/utils";
import { SECTIONS } from "./navigation";

const PAGES: SearchResult[] = SECTIONS.flatMap(({ items }) =>
  items.map(({ to, label }) => ({ id: to, group: "Pages", title: label, detail: "", to }))
);

const toResult = ({ kind, id, title, detail }: SearchEntry): SearchResult => {
  switch (kind) {
    case "product":
      return { id, group: "Products", title, detail, to: productPath(id) };
    case "material":
      return { id, group: "Materials", title, detail, to: stockPath(id) };
    case "order":
      return { id, group: "Orders", title, detail, to: `/orders?${new URLSearchParams({ q: title })}` };
  }
};

/** Jumps to any page, product, material or recent order. Opens with ⌘K or Ctrl+K. */
export function QuickSearch() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      setOpen((current) => !current);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        aria-label="Search"
        aria-keyshortcuts="Meta+K Control+K"
        className="inline-flex h-10 min-w-10 items-center justify-center gap-2 rounded-md text-sm text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:w-56 sm:justify-start sm:border sm:border-input sm:bg-card sm:px-3"
      >
        <Search aria-hidden size={18} />
        <span className="hidden sm:inline">Search</span>
        <kbd aria-hidden className="ml-auto hidden font-sans text-xs sm:inline">
          ⌘K
        </kbd>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50 animate-in fade-in-0" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-x-4 top-[12dvh] z-50 mx-auto flex max-h-[70dvh] max-w-xl flex-col overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-xl outline-none animate-in fade-in-0"
        >
          <Dialog.Title className="sr-only">Search</Dialog.Title>
          <SearchBox onDone={() => setOpen(false)} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

const optionId = (index: number) => `search-option-${index}`;

function SearchBox({ onDone }: { onDone: () => void }) {
  const navigate = useNavigate();
  const { data, load } = useFetcher<SearchEntry[]>();
  const [text, setText] = useState("");
  const [active, setActive] = useState(0);

  // Loaded when search opens, so pages do not wait for it.
  useEffect(() => {
    void load("/api/search");
  }, [load]);

  const entries = useMemo(() => [...PAGES, ...(data ?? []).map(toResult)], [data]);
  const results = useMemo(() => findMatches(entries, text), [entries, text]);

  function openResult(result: SearchResult | undefined) {
    if (!result) return;
    onDone();
    navigate(result.to);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter") {
      event.preventDefault();
      openResult(results[active]);
    } else if ((event.key === "ArrowDown" || event.key === "ArrowUp") && results.length > 0) {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      const next = (active + step + results.length) % results.length;
      setActive(next);
      document.getElementById(optionId(next))?.scrollIntoView({ block: "nearest" });
    }
  }

  return (
    <>
      <div className="flex items-center gap-3 border-b border-border px-4">
        <Search aria-hidden size={18} className="shrink-0 text-muted-foreground" />
        <input
          autoFocus
          role="combobox"
          aria-label="Search pages, products, materials and orders"
          aria-expanded={results.length > 0}
          aria-controls="search-results"
          aria-autocomplete="list"
          aria-activedescendant={results.length > 0 ? optionId(active) : undefined}
          placeholder="Search pages, products, materials, orders"
          autoComplete="off"
          spellCheck={false}
          value={text}
          onChange={(event) => {
            setText(event.currentTarget.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          className="h-13 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
        />
      </div>
      <p role="status" className={results.length > 0 ? "sr-only" : "px-4 py-8 text-center text-sm text-muted-foreground"}>
        {results.length > 0
          ? `${results.length} results`
          : data
            ? "Nothing found."
            : "Loading…"}
      </p>
      <ul id="search-results" role="listbox" aria-label="Results" className="overflow-y-auto p-2 empty:hidden">
        {results.map((result, index) => (
          <li
            key={`${result.group}-${result.id}`}
            id={optionId(index)}
            role="option"
            aria-selected={index === active}
            onPointerMove={() => setActive(index)}
            onClick={() => openResult(result)}
            className={cn(
              "flex cursor-pointer items-center justify-between gap-4 rounded-md px-3 py-2.5 text-sm",
              index === active && "bg-accent text-accent-foreground"
            )}
          >
            <span className="min-w-0 truncate">
              <span className="font-medium">{result.title}</span>
              {result.detail && (
                <span className="ml-2 text-muted-foreground">{result.detail}</span>
              )}
            </span>
            <span className="shrink-0 text-xs text-muted-foreground">{result.group}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
