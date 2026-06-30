import React from "react";
import { Menu } from "lucide-react";
import { ThemeToggle } from "~/components/theme-toggle";

interface NavbarProps {
  /** Whether the app is running on seeded data without a Shopify connection. */
  demoMode?: boolean;
}

const Navbar: React.FC<NavbarProps> = ({ demoMode = false }) => {
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border bg-card/80 px-4 backdrop-blur-md md:px-8">
      <button
        type="button"
        aria-label="Open navigation"
        className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground md:hidden"
        onClick={() =>
          document
            .querySelector(".sidebar")
            ?.classList.toggle("-translate-x-full")
        }
      >
        <Menu size={20} />
      </button>

      <div className="flex-1" />

      {demoMode && (
        <span className="badge badge-warning" title="Running on seeded demo data">
          Demo mode
        </span>
      )}

      <ThemeToggle />
    </header>
  );
};

export default Navbar;
