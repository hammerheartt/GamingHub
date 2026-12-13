import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import {
    Gamepad2, Menu, X, Monitor, Disc3, CalendarCheck, CalendarPlus, Shield, LogIn, LogOut, User,
    MapPin, Phone, Mail, Clock, UserPlus,
} from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { hasRole } from '../auth/jwt'
import Modal from './Modal'

export type LayoutContext = { askLogin: () => void }

export default function Layout() {
    const { user, loading, logout } = useAuth()
    const [open, setOpen] = useState(false)
    const [askLogin, setAskLogin] = useState(false)
    const navigate = useNavigate()
    const { pathname } = useLocation()
    const isAdmin = hasRole(user, 'Admin')

    useEffect(() => {
        window.scrollTo(0, 0)
    }, [pathname])
    
    async function handleLogout() {
        await logout()
        navigate('/')
    }

    function handleReserveNow() {
        if (user) navigate('/reserve')
        else setAskLogin(true)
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
                        {user && !isAdmin && <NavLink to="/reservations"><CalendarCheck size={18} /> My reservations</NavLink>}
                        {isAdmin && <NavLink to="/admin"><Shield size={18} /> Admin</NavLink>}

                        <div className="auth">
                            {loading ? (
                                <span className="auth-placeholder" />
                            ) : (
                                <>
                                    {isAdmin ? (
                                        <Link to="/admin" className="btn btn-primary"><Shield size={16} /> Admin panel</Link>
                                    ) : (
                                        <button className="btn btn-primary" onClick={handleReserveNow}>
                                            <CalendarPlus size={16} /> Reserve now
                                        </button>
                                    )}
                                    {user ? (
                                        <div className="user-chip">
                                            <span className="user-chip-name"><User size={16} /> {user.userName}</span>
                                            <button className="user-chip-logout" onClick={handleLogout} aria-label="Log out" title="Log out">
                                                <LogOut size={16} />
                                            </button>
                                        </div>
                                    ) : (
                                        <Link to="/login" className="btn btn-ghost"><LogIn size={16} className="accent-icon" /> Login</Link>
                                    )}
                                </>
                            )}
                        </div>
                    </nav>
                </div>
            </header>

            <main className="content">
                <Outlet context={{ askLogin: () => setAskLogin(true) } satisfies LayoutContext} />
            </main>

            <footer className="footer">
                <div className="footer-inner">
                    <div>
                        <h3>GamingHub</h3>
                        <p>PC and console gaming club. Reserve your station online and play with friends.</p>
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

            <Modal open={askLogin} title="Log in to reserve" onClose={() => setAskLogin(false)}>
                <p className="muted">You need an account to reserve a station. It takes less than a minute.</p>
                <div className="modal-actions">
                    <Link to="/login" className="btn btn-primary" onClick={() => setAskLogin(false)}>
                        <LogIn size={16} /> Login
                    </Link>
                    <Link to="/register" className="btn btn-outline" onClick={() => setAskLogin(false)}>
                        <UserPlus size={16} /> Create account
                    </Link>
                </div>
            </Modal>
        </div>
    )
}