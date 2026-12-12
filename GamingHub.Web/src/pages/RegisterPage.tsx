import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { UserPlus } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { ApiError } from '../api/client'

export default function RegisterPage() {
    const { user, register } = useAuth()
    const navigate = useNavigate()

    const [form, setForm] = useState({ userName: '', email: '', password: '', confirm: '' })
    const [errors, setErrors] = useState<string[]>([])
    const [submitting, setSubmitting] = useState(false)

    if (user) return <Navigate to="/" replace />

    function update(e: ChangeEvent<HTMLInputElement>) {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    async function handleSubmit(e: FormEvent) {
        e.preventDefault()
        if (form.password !== form.confirm) {
            setErrors(['Passwords do not match.'])
            return
        }
        setErrors([])
        setSubmitting(true)
        try {
            await register(form.userName, form.email, form.password)
            navigate('/', { replace: true })
        } catch (err) {
            if (err instanceof ApiError && err.errors) setErrors(Object.values(err.errors).flat())
            else setErrors([err instanceof Error ? err.message : 'Registration failed.'])
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <section className="auth-page">
            <img className="auth-img" src="/images/auth.jpg" alt="Gamer with headphones in front of a monitor" />
            <form className="form" onSubmit={handleSubmit}>
                <h1>Create account</h1>

                <div className="field">
                    <label htmlFor="userName">Username</label>
                    <input id="userName" name="userName" value={form.userName} onChange={update}
                           autoComplete="username" required />
                </div>

                <div className="field">
                    <label htmlFor="email">Email</label>
                    <input id="email" name="email" type="email" value={form.email} onChange={update}
                           autoComplete="email" required />
                </div>

                <div className="field">
                    <label htmlFor="password">Password</label>
                    <input id="password" name="password" type="password" value={form.password} onChange={update}
                           autoComplete="new-password" minLength={6} required />
                    <small>At least 6 characters, with upper and lower case, a digit and a symbol.</small>
                </div>

                <div className="field">
                    <label htmlFor="confirm">Repeat password</label>
                    <input id="confirm" name="confirm" type="password" value={form.confirm} onChange={update}
                           autoComplete="new-password" required />
                </div>

                {errors.length > 0 && (
                    <ul className="form-error" role="alert">
                        {errors.map(msg => <li key={msg}>{msg}</li>)}
                    </ul>
                )}

                <button className="btn btn-primary" type="submit" disabled={submitting}>
                    <UserPlus size={16} /> {submitting ? 'Creating…' : 'Create account'}
                </button>

                <p className="form-hint">Already have an account? <Link to="/login">Login</Link></p>
            </form>
        </section>
    )
}