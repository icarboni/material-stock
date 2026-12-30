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
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "~/components/ui/sidebar";
import { FEATURES, type Features } from "~/lib/features";
import { APP_NAME } from "~/lib/page-title";

interface NavigationItem {
  /** Hides the page while this feature is off. */
  feature?: keyof Features;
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
  { to: "/labels", icon: Tag, label: "Labels", feature: "labels" },
];

const isOn = ({ feature }: NavigationItem) => !feature || FEATURES[feature];

/** The groups of the menu. Quick search offers the same pages. */
const MENUS = [OVERVIEW.filter(isOn), RECORDS.filter(isOn)];

export const PAGES = MENUS.flat();

export function Brand() {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-2.5 rounded-md text-lg font-bold tracking-tight whitespace-nowrap text-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <Logo />
      {APP_NAME}
    </Link>
  );
}

export function Navigation({ onNavigate }: { onNavigate?: () => void }) {
  const [overview, records] = MENUS;
  const menuOf = (items: NavigationItem[]) => (
    <SidebarMenu>
      {items.map(({ to, icon: Icon, label }) => (
        <SidebarMenuItem key={to}>
          <SidebarMenuButton asChild>
            <NavLink to={to} end={to === "/"} prefetch="intent" onClick={onNavigate}>
              <Icon aria-hidden strokeWidth={1.8} />
              {label}
            </NavLink>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );

  return (
    <nav aria-label="Main" className="max-lg:py-2">
      {menuOf(overview)}
      <SidebarSeparator />
      {menuOf(records)}
    </nav>
  );
}
