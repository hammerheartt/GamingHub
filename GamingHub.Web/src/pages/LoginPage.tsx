import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { LogIn } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'

export default function LoginPage() {
    const { user, login } = useAuth()
    const navigate = useNavigate()
    
    const [userName, setUserName] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [submitting, setSubmitting] = useState(false)

    if (user) return <Navigate to="/" replace />

    async function handleSubmit(e: FormEvent) {
        e.preventDefault()
        setError('')
        setSubmitting(true)
        try {
            await login(userName, password)
            navigate('/', { replace: true })
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Login failed.')
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <section className="auth-page">
            <img className="auth-img" src="/images/auth.jpg" alt="Gamer with headphones in front of a monitor" />
            <form className="form" onSubmit={handleSubmit}>
                <h1>Login</h1>

                <div className="field">
                    <label htmlFor="userName">Username</label>
                    <input id="userName" value={userName} onChange={e => setUserName(e.target.value)}
                           autoComplete="username" required />
                </div>

                <div className="field">
                    <label htmlFor="password">Password</label>
                    <input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)}
                           autoComplete="current-password" required />
                </div>

                {error && <p className="form-error" role="alert">{error}</p>}

                <button className="btn btn-primary" type="submit" disabled={submitting}>
                    <LogIn size={16} /> {submitting ? 'Logging in…' : 'Login'}
                </button>

                <p className="form-hint">No account? <Link to="/register">Create one</Link></p>
            </form>
        </section>
    )
}