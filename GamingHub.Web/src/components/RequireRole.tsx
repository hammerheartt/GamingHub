import { Navigate, Outlet } from "react-router";
import { useAuth } from "../auth/AuthContext";
import type { Role } from "../auth/jwt";

export default function RequireRole({ roles }: {roles: Role[]}) {
    const { user } = useAuth()

    if (!user || !roles.some(r => user.roles.includes(r))) return <Navigate to="/" replace />
    return <Outlet />
}