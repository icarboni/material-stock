import {
  CalendarDays,
  ChartNoAxesColumn,
  House,
  Layers,
  Package,
  ShoppingBag,
  ShoppingCart,
  Tag,
  type LucideIcon,
} from "lucide-react";
import { Link, NavLink } from "react-router";
import { Logo } from "~/components/illustrations";
import { APP_NAME } from "~/lib/page-title";
import { cn } from "~/lib/utils";

interface NavigationItem {
  to: string;
  icon: LucideIcon;
  label: string;
}

const OVERVIEW: NavigationItem[] = [
  { to: "/", icon: House, label: "Home" },
  { to: "/analytics", icon: ChartNoAxesColumn, label: "Analytics" },
  { to: "/planner", icon: CalendarDays, label: "Planner" },
];

const RECORDS: NavigationItem[] = [
  { to: "/products", icon: Package, label: "Products" },
  { to: "/materials", icon: Layers, label: "Materials" },
  { to: "/purchasing", icon: ShoppingCart, label: "Purchasing" },
  { to: "/orders", icon: ShoppingBag, label: "Orders" },
  { to: "/labels", icon: Tag, label: "Labels" },
];

export const PAGES = [...OVERVIEW, ...RECORDS];

export function Brand() {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-2.5 whitespace-nowrap rounded-md text-lg font-bold tracking-tight outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <Logo />
      {APP_NAME}
    </Link>
  );
}

export function Navigation({
  onNavigate,
  className,
}: {
  onNavigate?: () => void;
  className?: string;
}) {
  const listOf = (items: NavigationItem[]) => (
    <ul className="contents">
      {items.map(({ to, icon: Icon, label }) => (
        <li key={to}>
          <NavLink
            to={to}
            end={to === "/"}
            prefetch="intent"
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex h-11 items-center gap-3.5 rounded-md px-3.5 text-[0.9375rem] outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring/50",
                isActive
                  ? "bg-selected font-semibold text-link"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )
            }
          >
            <Icon aria-hidden size={20} strokeWidth={1.8} />
            {label}
          </NavLink>
        </li>
      ))}
    </ul>
  );

  return (
    <nav aria-label="Main" className={className}>
      {listOf(OVERVIEW)}
      <hr className="mx-3 my-3 border-border max-lg:hidden" />
      {listOf(RECORDS)}
    </nav>
  );
}
