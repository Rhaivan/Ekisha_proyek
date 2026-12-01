import { Navigate, useLocation } from "react-router-dom";
import { useAppStore } from "../store/useAppStore.js";
export default function RequireAuth({ children, role }) {
  const user = useAppStore((state) => state.user);
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  let account = user;
  try { const records = JSON.parse(localStorage.getItem("ekisha-local-users") || "[]"); account = records.find((item) => item.id === user.id) || user; } catch {}
  if (account.blocked || account.active === false) return <Navigate to="/login" replace />;
  if (role && account.role !== role) return <Navigate to={account.role === "admin" ? "/admin" : "/dashboard"} replace />;
  return children;
}

