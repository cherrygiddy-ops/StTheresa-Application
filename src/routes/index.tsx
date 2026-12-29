import { createBrowserRouter, Navigate } from "react-router-dom";
import Login from "@/components/auth/Login";
import Dashboard from "@/components/pages/Dashboard";
import MembersPage from "@/components/pages/MembersPage";
import FinancePage from "@/components/pages/FinancePage";
import ReportsPage from "@/components/pages/ReportsPage";
import PlaceholderPage from "@/components/pages/PlaceholderPage";
import OrganizationPage from "@/components/pages/OrganizationPage";
import { PrivateRoutes } from "./PrivateRoutes";
import ErrorPage from "./ErrorPage";
import Layout from "@/pages/Layout";
import SacramentsPage from "@/components/pages/SacramentsPage";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    errorElement: <ErrorPage />,
    children: [{ index: true, element: <Login /> }],
  },
  {
    element: <PrivateRoutes />,
    errorElement: <ErrorPage />,
    children: [
      { path: "dashboard", element: <Dashboard /> },
      { path: "organization", element: <OrganizationPage /> },
      { path: "members", element: <MembersPage /> },
      { path: "sacraments", element: <SacramentsPage /> },
      { path: "finance", element: <FinancePage /> },
      { path: "pastoral", element: <PlaceholderPage /> },
      { path: "events", element: <PlaceholderPage /> },
      { path: "reports", element: <ReportsPage /> },
      { path: "settings", element: <PlaceholderPage /> },
      { path: "*", element: <Navigate to="/dashboard" replace /> },
    ],
  },
]);

export default router;
