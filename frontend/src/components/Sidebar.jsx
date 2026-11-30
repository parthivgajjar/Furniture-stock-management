
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  AlertTriangle,
  Warehouse
} from "lucide-react";

import { NavLink } from "react-router-dom";

function Sidebar() {

  const menuItems = [
    {
      name: "Dashboard",
      path: "/",
      icon: LayoutDashboard
    },
    {
      name: "All Products",
      path: "/products",
      icon: Package
    },
    {
      name: "Add Product",
      path: "/add-product",
      icon: PlusCircle
    },
    
  ];

  return (
    <div className="fixed left-0 top-0 z-30 h-screen w-64 overflow-y-auto bg-slate-900 p-5 text-white">

      <h1 className="text-2xl font-bold mb-10">
        Furniture<span className="text-blue-400">Stock</span>
      </h1>

      <p className="text-gray-400 text-sm mb-4">
        MAIN MENU
      </p>

      <div className="space-y-3">

        {menuItems.map((item, index) => {

          const Icon = item.icon;

          return (
            <NavLink
              key={index}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) => {

                const selected =
                  isActive &&
                  (
                    item.name === "Dashboard" ||
                    item.name === "All Products" ||
                    item.name === "Add Product"
                  );

                return `flex items-center gap-3 p-3 rounded-lg transition ${
                  selected
                    ? "bg-blue-600 text-white"
                    : "text-white hover:bg-slate-700"
                }`;
              }}
            >
              <Icon size={20} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}

      </div>

      <div className="mt-16 border-t border-slate-700 pt-5">

        <p className="text-gray-400 text-xs">
          FURNITURE STOCK SYSTEM
        </p>

        <p className="text-sm mt-2">
          My Inventory
        </p>

      </div>

    </div>
  );
}

export default Sidebar;
