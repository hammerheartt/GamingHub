import { Link } from 'react-router'
import { Monitor, Gamepad2, CalendarClock } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { hasRole } from '../auth/jwt'

export default function HomePage() {
    const { user } = useAuth()

    return (
        <>
            <section className="hero">
                <div>
                    <h1>GamingHub - PC and console club in Vilnius</h1>
                    <p>High-end PCs and PlayStation consoles. Pick a station, choose a time, and it's yours.</p>
                    <div className="hero-actions">
                        <Link to="/rooms" className="btn btn-primary">Browse rooms</Link>
                        {!user
                            ? <Link to="/register" className="btn btn-outline">Create account</Link>
                            : hasRole(user, 'Admin')
                                ? <Link to="/admin" className="btn btn-outline">Admin panel</Link>
                                : <Link to="/reservations" className="btn btn-outline">My reservations</Link>}
                    </div>
                </div>
                <img src="/images/hero.jpg" alt="Gaming club with PC stations and neon lights" />
            </section>

            <section className="grid">
                <div className="card"><Monitor size={28} /><h3>PC rooms</h3><p>RTX graphics, high refresh rate monitors.</p></div>
                <div className="card"><Gamepad2 size={28} /><h3>Console lounge</h3><p>PlayStation and Xbox with big screens.</p></div>
                <div className="card"><CalendarClock size={28} /><h3>Easy booking</h3><p>Reserve from 30 minutes to 12 hours.</p></div>
            </section>
        </>
    )
}