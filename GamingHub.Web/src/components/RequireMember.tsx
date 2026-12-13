import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import { hasRole } from '../auth/jwt'

export default function RequireMember() {
    const { user, loading } = useAuth()
    if (loading) return null
    if (!user) return <Navigate to="/login" replace />
    if (hasRole(user, 'Admin')) return <Navigate to="/admin" replace />
    return <Outlet />
}