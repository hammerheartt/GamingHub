import { Navigate, Route, Routes } from 'react-router'
import Layout from './components/Layout'
import RequireAuth from './components/RequireAuth'
import RequireRole from './components/RequireRole'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import HomePage from './pages/HomePage'
import RoomsPage from './pages/RoomsPage'
import RoomDetailsPage from './pages/RoomDetailsPage'
import StationDetailsPage from './pages/StationDetailsPage'
import ReservePage from './pages/ReservePage'
import MyReservationsPage from './pages/MyReservationsPage'
import RequireMember from './components/RequireMember'
import GamesPage from './pages/GamesPage'
import AdminLayout from './pages/admin/AdminLayout'
import AdminRoomsPage from './pages/admin/AdminRoomsPage'
import AdminRoomStationsPage from './pages/admin/AdminRoomStationsPage'
import AdminGamesPage from './pages/admin/AdminGamesPage'
import AdminReservationsPage from './pages/admin/AdminReservationsPage'
import ErrorMessage from './components/ErrorMessage'

export default function App() {
    return (
        <Routes>
            <Route element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="rooms" element={<RoomsPage />} />
                <Route path="rooms/:roomId" element={<RoomDetailsPage />} />
                <Route path="rooms/:roomId/stations/:stationId" element={<StationDetailsPage />} />
                <Route path="games" element={<GamesPage />} />
                <Route path="login" element={<LoginPage />} />
                <Route path="register" element={<RegisterPage />} />

                <Route element={<RequireMember />}>
                    <Route path="reserve" element={<ReservePage />} />
                    <Route path="reservations" element={<MyReservationsPage />} />
                </Route>

                <Route element={<RequireAuth />}>
                    <Route element={<RequireRole roles={['Admin']} />}>
                        <Route path="admin" element={<AdminLayout />}>
                            <Route index element={<Navigate to="rooms" replace />} />
                            <Route path="rooms" element={<AdminRoomsPage />} />
                            <Route path="rooms/:roomId" element={<AdminRoomStationsPage />} />
                            <Route path="games" element={<AdminGamesPage />} />
                            <Route path="reservations" element={<AdminReservationsPage />} />
                        </Route>
                    </Route>
                </Route>

                <Route path="*" element={<ErrorMessage message="Page not found" />} />
            </Route>
        </Routes>
    )
}