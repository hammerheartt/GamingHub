import { NavLink, Outlet } from 'react-router'
import { Shield, DoorOpen, Disc3, CalendarCheck } from 'lucide-react'

const tabClass = ({ isActive }: { isActive: boolean }) => (isActive ? 'tab active' : 'tab')

export default function AdminLayout() {
    return (
        <>
            <h1 className="admin-title"><Shield size={26} /> Admin panel</h1>
            <nav className="tabs admin-tabs" aria-label="Admin sections">
                <NavLink to="/admin/rooms" className={tabClass}><DoorOpen size={16} /> Rooms</NavLink>
                <NavLink to="/admin/games" className={tabClass}><Disc3 size={16} /> Games</NavLink>
                <NavLink to="/admin/reservations" className={tabClass}><CalendarCheck size={16} /> Reservations</NavLink>
            </nav>
            <Outlet />
        </>
    )
}