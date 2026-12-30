import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFetcher, useNavigate } from "react-router";
import type { SearchEntry } from "~/.server/material-stock/application/search/search-index-builder";
import { Text } from "~/components/text";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "~/components/ui/command";
import { Dialog, DialogContent, DialogTitle } from "~/components/ui/dialog";
import { productPath, stockPath } from "~/lib/paths";
import { findMatches, type SearchResult } from "~/lib/quick-search";
import { PAGES } from "./navigation";

const PAGE_RESULTS: SearchResult[] = PAGES.map(({ to, label }) => ({
  id: to,
  group: "Pages",
  title: label,
  detail: "",
  to,
}));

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

/** Opens search with ⌘K or Ctrl+K, and returns focus to where it was. */
export function useQuickSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const openedFrom = useRef<Element | null>(null);

  const open = useCallback(() => {
    openedFrom.current = document.activeElement;
    setIsOpen(true);
  }, []);
  const close = useCallback(() => setIsOpen(false), []);
  const restoreFocus = useCallback(() => {
    if (openedFrom.current instanceof HTMLElement) openedFrom.current.focus();
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      if (isOpen) close();
      else open();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, open, close]);

  return { isOpen, open, close, restoreFocus };
}

/** Jumps to any page, product, material or recent order. */
export function QuickSearch({
  isOpen,
  close,
  restoreFocus,
}: ReturnType<typeof useQuickSearch>) {
  return (
    <Dialog open={isOpen} onOpenChange={(next) => !next && close()}>
      <DialogContent
        variant="command"
        aria-describedby={undefined}
        onCloseAutoFocus={restoreFocus}
      >
        <DialogTitle className="sr-only">Search</DialogTitle>
        <SearchBox onDone={close} />
      </DialogContent>
    </Dialog>
  );
}

function SearchBox({ onDone }: { onDone: () => void }) {
  const navigate = useNavigate();
  const { data, load } = useFetcher<SearchEntry[]>();
  const [text, setText] = useState("");

  // Loaded when search opens, so pages do not wait for it.
  useEffect(() => {
    void load("/api/search");
  }, [load]);

  const entries = useMemo(() => [...PAGE_RESULTS, ...(data ?? []).map(toResult)], [data]);
  const results = useMemo(() => findMatches(entries, text), [entries, text]);

  return (
    // `findMatches` decides what matches, and in which order.
    <Command shouldFilter={false} loop label="Search pages, products, materials and orders">
      <CommandInput
        autoFocus
        placeholder="Search pages, products, materials, orders"
        value={text}
        onValueChange={setText}
      />
      <CommandList label="Results">
        <CommandEmpty>{data ? "Nothing found." : "Loading…"}</CommandEmpty>
        {results.map(({ group, id, title, detail, to }) => (
          <CommandItem
            key={`${group}-${id}`}
            value={`${group}-${id}`}
            onSelect={() => {
              onDone();
              navigate(to);
            }}
          >
            <span className="min-w-0 flex-1 truncate">
              {title} <Text>{detail}</Text>
            </span>
            <Text variant="detail">{group}</Text>
          </CommandItem>
        ))}
      </CommandList>
    </Command>
  );
}
