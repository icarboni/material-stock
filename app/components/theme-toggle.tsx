import { Moon, Sun } from "lucide-react";
import { cn } from "~/lib/utils";

const STORAGE_KEY = "theme";

/**
 * Runs before the first paint, so the wrong theme never flashes. Light is the
 * default, whatever the system uses.
 */
export const THEME_SCRIPT = `try{if(localStorage.getItem("${STORAGE_KEY}")==="dark")document.documentElement.dataset.theme="dark"}catch{}`;

function toggleTheme() {
  const { dataset } = document.documentElement;
  dataset.theme = dataset.theme === "dark" ? "light" : "dark";
  try {
    localStorage.setItem(STORAGE_KEY, dataset.theme);
  } catch {
    // Storage can be blocked. The theme then lasts until the next visit.
  }
}

/** CSS shows the right icon and label, so the server need not know the theme. */
export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const label = compact ? "sr-only" : undefined;
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={cn(
        "inline-flex h-10.5 items-center justify-center gap-2 rounded-md font-semibold text-link outline-none transition-colors hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50",
        compact ? "w-10.5" : "border border-border bg-card px-4 shadow-card"
      )}
    >
      <Moon aria-hidden size={19} className="dark:hidden" />
      <Sun aria-hidden size={19} className="hidden dark:block" />
      <span className={cn(label, "dark:hidden")}>Dark mode</span>
      <span className={cn(label, "hidden dark:inline")}>Light mode</span>
    </button>
  );
}
