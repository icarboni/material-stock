import { cn } from "cn";
import { Moon, Sun } from "lucide-react";
import { Button } from "~/components/ui/button";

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
  const label = compact && "sr-only";
  return (
    <Button
      variant={compact ? "ghost" : "outline"}
      size={compact ? "icon" : "default"}
      onClick={toggleTheme}
    >
      <Moon aria-hidden className="dark:hidden" />
      <Sun aria-hidden className="not-dark:hidden" />
      <span className={cn(label, "dark:hidden")}>Dark mode</span>
      <span className={cn(label, "not-dark:hidden")}>Light mode</span>
    </Button>
  );
}
