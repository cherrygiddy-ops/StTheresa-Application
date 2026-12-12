import { useLocation } from "react-router-dom";

const titles: Record<string, string> = {
  "/organization": "Parish Structure",
  "/members": "Parish Members",
  "/sacraments": "Sacraments",
  "/finance": "Parish Finance",
  "/pastoral": "Pastoral Activities",
  "/events": "Events & Calendar",
  "/reports": "Reports",
  "/settings": "System Settings",
};

export default function PlaceholderPage() {
  const location = useLocation();
  const title = titles[location.pathname] || "Coming Soon";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
      <p className="mx-auto mt-3 max-w-md text-sm text-slate-500">
        This section will be developed next. For now, we are using demo data
        while building the parish interface.
      </p>
      <span className="mt-6 inline-block rounded-full bg-amber-50 px-4 py-2 text-xs font-medium text-amber-700">
        Under Development
      </span>
    </div>
  );
}
