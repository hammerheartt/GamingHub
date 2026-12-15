import { useEffect, useState, type ReactNode } from "react";
import { AuthContext } from "./AuthContext";
import { readUser, type CurrentUser } from "./jwt";
import { login as apiLogin, logout as apiLogout, register as apiRegister, onSessionExpired, restoreSession } from '../api/client'

export function AuthProvider({ children }: { children: ReactNode}) {
    const [user, setUser] = useState<CurrentUser | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        restoreSession()
            .then(token => { if (token) setUser(readUser(token))})
            .finally(() => setLoading(false))
    }, [])

    useEffect(() => {
        onSessionExpired(() => setUser(null))
        return () => onSessionExpired(null)
    }, [])

   async function login(userName: string, password: string) {
        const token = await apiLogin(userName, password)
        setUser(readUser(token))
    }

    async function register(userName: string, email: string, password: string) {
        await apiRegister(userName, email, password);
        await login(userName, password);
    }

    async function logout() {
        await apiLogout()
        setUser(null)
    }

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    )
}