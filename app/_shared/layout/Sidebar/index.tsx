import React from "react";
import {
  LayoutDashboard,
  Boxes,
  Layers,
  ShoppingCart,
  Printer,
  Package,
} from "lucide-react";
import { NavLink } from "react-router";

interface NavItemProps {
  to: string;
  icon: React.ReactNode;
  label: string;
}

const sections: { title: string; items: NavItemProps[] }[] = [
  {
    title: "General",
    items: [
      { to: "/", icon: <LayoutDashboard size={18} />, label: "Dashboard" },
    ],
  },
  {
    title: "Stock",
    items: [
      { to: "/products", icon: <Boxes size={18} />, label: "Products" },
      { to: "/materials", icon: <Layers size={18} />, label: "Materials" },
    ],
  },
  {
    title: "Orders",
    items: [
      { to: "/orders", icon: <ShoppingCart size={18} />, label: "Orders" },
      { to: "/labels", icon: <Printer size={18} />, label: "Labels" },
    ],
  },
];

const Sidebar: React.FC = () => {
  return (
    <aside className="sidebar fixed inset-y-0 left-0 z-30 flex w-64 -translate-x-full flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-transform duration-300 ease-out md:translate-x-0">
      <div className="flex h-14 items-center gap-2.5 border-b border-sidebar-border px-5">
        <span className="flex size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
          <Package size={18} />
        </span>
        <span className="text-[15px] font-semibold tracking-tight text-sidebar-foreground">
          Material Stock
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5">
        {sections.map((section) => (
          <div key={section.title} className="mb-6 last:mb-0">
            <h3 className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {section.title}
            </h3>
            <div className="space-y-0.5">
              {section.items.map((item) => (
                <NavItem key={item.to} {...item} />
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-sidebar-border px-5 py-4">
        <p className="text-xs text-muted-foreground">
          Inventory &amp; bill of materials
        </p>
      </div>
    </aside>
  );
};

const NavItem: React.FC<NavItemProps> = ({ to, icon, label }) => {
  return (
    <NavLink
      to={to}
      end={to === "/"}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
          isActive
            ? "bg-sidebar-accent text-sidebar-accent-foreground"
            : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
        }`
      }
    >
      <span className="flex size-5 items-center justify-center">{icon}</span>
      <span>{label}</span>
    </NavLink>
  );
};

export default Sidebar;
