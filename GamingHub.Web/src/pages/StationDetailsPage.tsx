import { useEffect, useState } from 'react'
import { Link, useNavigate, useOutletContext, useParams } from 'react-router'
import { ArrowLeft, CalendarPlus, Cpu, Gamepad2, Disc3, Clock } from 'lucide-react'
import { api, ApiError } from '../api/client'
import type { StationDetails } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import { hasRole } from '../auth/jwt'
import ErrorMessage from '../components/ErrorMessage'
import type { LayoutContext } from '../components/Layout'
import { stationImage } from '../utils/roomImage'
import { formatSlot } from '../utils/format'

export default function StationDetailsPage() {
    const { roomId, stationId } = useParams()
    const { user } = useAuth()
    const { askLogin } = useOutletContext<LayoutContext>()
    const navigate = useNavigate()

    const [station, setStation] = useState<StationDetails | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        api<StationDetails>(`/rooms/${roomId}/stations/${stationId}/details`)
            .then(setStation)
            .catch(e => setError(e instanceof ApiError && e.status === 404 ? 'Station not found' : 'Could not load the station'))
            .finally(() => setLoading(false))
    }, [roomId, stationId])

    if (loading) return null
    if (error || !station) return <ErrorMessage message={error} backTo={`/rooms/${roomId}`} backLabel="Back to room" />

    function handleReserve() {
        if (!user) return askLogin()
        navigate(`/reserve?roomId=${roomId}&stationId=${stationId}`)
    }

    const isConsole = station.platform !== null
    const specs = isConsole
        ? [['Platform', station.platform], ['Seats', station.seats], ['Screen', station.screen]]
        : [['CPU', station.cpu], ['GPU', station.gpu], ['RAM', station.ramGb && `${station.ramGb} GB`], ['Screen', station.screen]]

    return (
        <>
            <Link to={`/rooms/${roomId}`} className="back-link"><ArrowLeft size={18} /> {station.room.name}</Link>

            <section className="room-hero">
                <img src={stationImage(station)} alt={station.name} />
                <div className="room-info">
                    <span className="badge">
                        {isConsole ? <Gamepad2 size={16} /> : <Cpu size={16} />} {station.platform ?? 'PC'}
                    </span>
                    <h1>{station.name}</h1>
                    <p className="price">{station.room.hourlyRate} € / h</p>

                    <dl className="spec-list">
                        {specs.map(([label, value]) => (
                            <div key={label}><dt>{label}</dt><dd>{value ?? '—'}</dd></div>
                        ))}
                    </dl>

                    {!hasRole(user, 'Admin') && (
                        station.isActive ? (
                            <button className="btn btn-primary btn-lg" onClick={handleReserve}>
                                <CalendarPlus size={18} /> Reserve this station
                            </button>
                        ) : (
                            <p className="form-error">This station is currently unavailable.</p>
                        )
                    )}
                </div>
            </section>

            {station.games.length > 0 && (
                <section className="section">
                    <h2><Disc3 size={22} /> Installed games</h2>
                    <ul className="chips">
                        {station.games.map(g => <li key={g.id} className="chip">{g.title}</li>)}
                    </ul>
                </section>
            )}

            <section className="section">
                <h2><Clock size={22} /> Already booked</h2>
                {station.upcomingReservations.length === 0 ? (
                    <p className="muted">No upcoming bookings. Any time is free.</p>
                ) : (
                    <ul className="slots">
                        {station.upcomingReservations.map(r => {
                            const { day, time } = formatSlot(r.startTime, r.endTime)
                            return <li key={r.startTime}><span>{day}</span><strong>{time}</strong></li>
                        })}
                    </ul>
                )}
            </section>
        </>
    )
}