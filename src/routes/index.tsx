import { createBrowserRouter, Navigate } from "react-router-dom";
import Login from "@/components/auth/Login";
import Dashboard from "@/components/pages/Dashboard";
import PlaceholderPage from "@/components/pages/PlaceholderPage";
import { PrivateRoutes } from "./PrivateRoutes";
import ErrorPage from "./ErrorPage";
import Layout from "@/pages/Layout";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <Login /> },
    ],
  },
  {
    element: <PrivateRoutes />,
    errorElement: <ErrorPage />,
    children: [
      { path: "dashboard", element: <Dashboard /> },
      { path: "organization", element: <PlaceholderPage /> },
      { path: "members", element: <PlaceholderPage /> },
      { path: "sacraments", element: <PlaceholderPage /> },
      { path: "finance", element: <PlaceholderPage /> },
      { path: "pastoral", element: <PlaceholderPage /> },
      { path: "events", element: <PlaceholderPage /> },
      { path: "reports", element: <PlaceholderPage /> },
      { path: "settings", element: <PlaceholderPage /> },
      { path: "*", element: <Navigate to="/dashboard" replace /> },
    ],
  },
]);

export default router;
