import {
  Activity,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  Church,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Settings,
  Users,
  Wallet,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/Store/AuthStore";

const navigation = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Parish Structure", path: "/organization", icon: Church },
  { label: "Members", path: "/members", icon: Users },
  { label: "Sacraments", path: "/sacraments", icon: BookOpen },
  { label: "Finance", path: "/finance", icon: Wallet },
  { label: "Pastoral Activities", path: "/pastoral", icon: Activity },
  { label: "Events & Calendar", path: "/events", icon: CalendarDays },
  { label: "Reports", path: "/reports", icon: ClipboardList },
  { label: "Settings", path: "/settings", icon: Settings },
];

export default function ParishSidebar() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <aside className="flex min-h-screen w-64 shrink-0 flex-col bg-emerald-950 text-white">
      <div className="flex h-20 items-center gap-3 border-b border-white/10 px-5">
        <div className="rounded-xl bg-white/10 p-2.5">
          <Church size={26} />
        </div>
        <div>
          <h1 className="font-bold">St Theresa</h1>
          <p className="text-xs text-emerald-300">Parish Management</p>
        </div>
      </div>

      <div className="px-5 pb-3 pt-7 text-xs font-semibold uppercase tracking-wider text-emerald-400">
        Main Menu
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
                  isActive
                    ? "bg-emerald-700 font-semibold text-white"
                    : "text-emerald-100/70 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon size={19} />
              <span>{item.label}</span>
              {item.path === "/dashboard" && (
                <ChevronLeft className="ml-auto rotate-180" size={15} />
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="mb-4">
          <p className="truncate text-sm font-semibold">
            {user?.username || "Parish Administrator"}
          </p>
          <p className="mt-1 text-xs text-emerald-300">
            {user?.role || "Administrator"}
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-emerald-100/70 hover:bg-red-500/20 hover:text-white"
        >
          <LogOut size={18} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
