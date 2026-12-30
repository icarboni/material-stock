import {
  BarChart3,
  Boxes,
  ClipboardList,
  Layers,
  LayoutDashboard,
  Package,
  Printer,
  ShoppingCart,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { NavLink } from "react-router";
import { APP_NAME } from "~/lib/page-title";
import { cn } from "~/lib/utils";

export const SECTIONS: {
  title: string;
  items: { to: string; icon: LucideIcon; label: string }[];
}[] = [
  {
    title: "Overview",
    items: [
      { to: "/", icon: LayoutDashboard, label: "Home" },
      { to: "/analytics", icon: BarChart3, label: "Analytics" },
    ],
  },
  {
    title: "Production",
    items: [
      { to: "/planner", icon: ClipboardList, label: "Planner" },
      { to: "/products", icon: Boxes, label: "Products" },
      { to: "/materials", icon: Layers, label: "Materials" },
      { to: "/purchasing", icon: Truck, label: "Purchasing" },
    ],
  },
  {
    title: "Sales",
    items: [
      { to: "/orders", icon: ShoppingCart, label: "Orders" },
      { to: "/labels", icon: Printer, label: "Labels" },
    ],
  },
];

export function Brand() {
  return (
    <span className="flex items-center gap-2.5">
      <span className="flex size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
        <Package aria-hidden size={18} />
      </span>
      <span className="text-[15px] font-semibold tracking-tight">
        {APP_NAME}
      </span>
    </span>
  );
}

export function Navigation({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Main" className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
      {SECTIONS.map(({ title, items }) => (
        <div key={title}>
          <p className="px-3 pb-2 text-xs font-medium text-muted-foreground">
            {title}
          </p>
          <ul className="space-y-0.5">
            {items.map(({ to, icon: Icon, label }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={to === "/"}
                  prefetch="intent"
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 md:py-2",
                      isActive
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-sidebar-foreground/85 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                    )
                  }
                >
                  <Icon aria-hidden size={18} />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
