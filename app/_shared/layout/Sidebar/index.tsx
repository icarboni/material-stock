import React from "react";
import {
  Home,
  CreditCard,
  ShoppingCart,
  Settings,
  Users,
  FileText,
  BarChart3,
  Printer,
  Calendar,
} from "lucide-react";
import { NavLink } from "react-router";

const Sidebar: React.FC = () => {
  return (
    <aside className="sidebar fixed left-0  w-64 h-full bg-white border-r border-gray-200 transform -translate-x-full md:translate-x-0 transition-transform duration-300 ease-in-out z-20">
      <div className="h-full flex flex-col overflow-y-auto">
        <div className="px-4 py-6">
          <h2 className="text-lg font-semibold text-gray-900">Shop Admin</h2>
        </div>
        <nav className="py-6 flex-1">
          <div className="px-4 mb-2">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              General
            </h3>
          </div>
          <NavItem to="/" icon={<Home size={18} />} label="Dashboard" />

          <>
            <div className="px-4 mt-6 mb-2">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Stock
              </h3>
            </div>
            <NavItem
              to="/products"
              icon={<FileText size={18} />}
              label="Products"
            />
            <NavItem
              to="/materials"
              icon={<BarChart3 size={18} />}
              label="Materials"
            />
            <NavItem
              to="/analytics"
              icon={<BarChart3 size={18} />}
              label="Stock Analytics"
            />
          </>

         {/*  <>
            <div className="px-4 mt-6 mb-2">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Subscriptions
              </h3>
            </div>
            <NavItem
              to="/contracts"
              icon={<Users size={18} />}
              label="Contracts"
            />
            <NavItem
              to="/admin/reports"
              icon={<BarChart3 size={18} />}
              label="Reports"
            />
          </> */}

          <>
            <div className="px-4 mt-6 mb-2">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Orders
              </h3>
            </div>
            <NavItem
              to="/orders"
              icon={<ShoppingCart size={18} />}
              label="Orders"
            />
            <NavItem to="/labels" icon={<Printer size={18} />} label="Labels" />
          </>

          <>
            <div className="px-4 mt-6 mb-2">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Calendars
              </h3>
            </div>
            <NavItem
              to="/calendars"
              icon={<Calendar size={18} />}
              label="Calendars"
            />
            <NavItem
              to="/calendarsbyorders"
              icon={<Calendar size={18} />}
              label="Calendars by Order"
            />
            <NavItem
              to="/calendar-expenses"
              icon={<Calendar size={18} />}
              label="Expenses"
            />
          </>

          <div className="px-4 mt-6 mb-2">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Account
            </h3>
          </div>
          <NavItem
            to="/settings"
            icon={<Settings size={18} />}
            label="Settings"
          />
        </nav>
      </div>
    </aside>
  );
};

interface NavItemProps {
  to: string;
  icon: React.ReactNode;
  label: string;
}

const NavItem: React.FC<NavItemProps> = ({ to, icon, label }) => {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center px-4 py-2.5 text-sm font-medium transition-colors duration-150 hover:bg-gray-100 ${
          isActive
            ? "text-primary-600 bg-primary-50 border-r-2 border-primary-600"
            : "text-gray-700"
        }`
      }
    >
      <span className="flex items-center justify-center w-6 h-6 mr-3">
        {icon}
      </span>
      <span>{label}</span>
    </NavLink>
  );
};

export default Sidebar;
