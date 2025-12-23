// src/app/guards/RequireAuth.tsx
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../providers/AuthProvider";

export function RequireAuth({ role }: { role?: "JobSeeker" | "Company" }) {
  const { me, loading } = useAuth();

  if (loading) return <div className="p-8">Yükleniyor…</div>;
  if (!me) return <Navigate to="/" replace />;
  if (role && me.role !== role) return <Navigate to="/" replace />;

  return <Outlet />;
}
