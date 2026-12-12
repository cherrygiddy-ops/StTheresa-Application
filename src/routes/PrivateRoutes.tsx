import { Navigate, Outlet } from "react-router-dom";
import ParishSidebar from "@/components/pages/ParishSidebar";
import { useAuthStore } from "@/Store/AuthStore";

export function PrivateRoutes() {
  const accessToken = useAuthStore((state) => state.accessToken);

  if (!accessToken) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <ParishSidebar />
      <main className="min-w-0 flex-1 overflow-x-hidden p-5 sm:p-8">
        <Outlet />
      </main>
    </div>
  );
}
