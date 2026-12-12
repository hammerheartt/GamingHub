import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import {
    Gamepad2, Menu, X, Monitor, Disc3, CalendarCheck, Shield, LogIn, LogOut, User,
    MapPin, Phone, Mail, Clock, Globe, MessageCircle,
} from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { hasRole } from '../auth/jwt'

export default function Layout() {
    const { user, loading, logout } = useAuth()
    const [open, setOpen] = useState(false)
    const navigate = useNavigate()

    async function handleLogout() {
        await logout()
        navigate('/')
    }

    return (
        <div className="app">
            <header className="header">
                <div className="header-inner">
                    <Link to="/" className="brand">
                        <Gamepad2 size={28} /> GamingHub
                    </Link>

                    <button
                        className="menu-toggle"
                        onClick={() => setOpen(o => !o)}
                        aria-label={open ? 'Close menu' : 'Open menu'}
                        aria-expanded={open}
                    >
                        {open ? <X size={26} /> : <Menu size={26} />}
                    </button>

                    <nav className={open ? 'nav open' : 'nav'} onClick={() => setOpen(false)}>
                        <NavLink to="/rooms"><Monitor size={18} /> Rooms</NavLink>
                        <NavLink to="/games"><Disc3 size={18} /> Games</NavLink>
                        {user && <NavLink to="/reservations"><CalendarCheck size={18} /> My reservations</NavLink>}
                        {hasRole(user, 'Admin') && <NavLink to="/admin"><Shield size={18} /> Admin</NavLink>}

                        <div className="auth">
                            {loading ? (
                                <span className="auth-placeholder" />
                            ) : user ? (
                                <>
                                    <span className="auth-user"><User size={18} /> {user.userName}</span>
                                    <button className="btn btn-outline" onClick={handleLogout}>
                                        <LogOut size={16} /> Logout
                                    </button>
                                </>
                            ) : (
                                <Link to="/login" className="btn btn-primary"><LogIn size={16} /> Login</Link>
                            )}
                        </div>
                    </nav>
                </div>
            </header>

            <main className="content">
                <Outlet />
            </main>

            <footer className="footer">
                <div className="footer-inner">
                    <div>
                        <h3>GamingHub</h3>
                        <p>PC and console gaming club. Book your station online and play with friends.</p>
                        <div className="social">
                            <a href="#" aria-label="Website"><Globe size={18} /></a>
                            <a href="#" aria-label="Chat"><MessageCircle size={18} /></a>
                            <a href="mailto:info@gaminghub.local" aria-label="Email"><Mail size={18} /></a>
                        </div>
                    </div>
                    <div>
                        <h3>Contact</h3>
                        <ul>
                            <li><MapPin size={16} /> Gedimino pr. 1, Vilnius</li>
                            <li><Phone size={16} /> +370 600 00000</li>
                            <li><Mail size={16} /> info@gaminghub.local</li>
                        </ul>
                    </div>
                    <div>
                        <h3>Opening hours</h3>
                        <ul>
                            <li><Clock size={16} /> Mon–Fri 12:00–02:00</li>
                            <li><Clock size={16} /> Sat–Sun 10:00–04:00</li>
                        </ul>
                    </div>
                </div>
                <div className="footer-bottom">© {new Date().getFullYear()} GamingHub</div>
            </footer>
        </div>
    )
}