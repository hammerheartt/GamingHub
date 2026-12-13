import { useEffect, useState } from 'react'
import { Link, useNavigate, useOutletContext, useParams } from 'react-router'
import { ArrowLeft, Monitor, Gamepad2, Users, Disc3, Cpu, CalendarPlus } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import type { LayoutContext } from '../components/Layout'
import { api, ApiError } from '../api/client'
import type { RoomDetails, Station } from '../api/types'
import { hasRole } from '../auth/jwt'
import ErrorMessage from '../components/ErrorMessage'
import { roomImage } from '../utils/roomImage'

function stationSpec(st: Station) {
    if (st.platform) return `${st.platform} · ${st.seats ?? 1} seats`
    return st.gpu ?? 'Gaming PC'
}

export default function RoomDetailsPage() {
    const { roomId } = useParams()
    const { user } = useAuth()
    const { askLogin } = useOutletContext<LayoutContext>()
    const navigate = useNavigate()
    const [room, setRoom] = useState<RoomDetails | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        api<RoomDetails>(`/rooms/${roomId}/details`)
            .then(setRoom)
            .catch(e => setError(e instanceof ApiError && e.status === 404 ? 'Room not found' : 'Could not load the room'))
            .finally(() => setLoading(false))
    }, [roomId])

    if (loading) return null
    if (error || !room) return <ErrorMessage message={error} backTo="/rooms" backLabel="All rooms" />
    function handleReserve() {
        if (!user) return askLogin()
        navigate(`/reserve?roomId=${roomId}`)
    }
    const TypeIcon = room.type === 'Console' ? Gamepad2 : Monitor

    return (
        <>
            <Link to="/rooms" className="back-link"><ArrowLeft size={18} /> All rooms</Link>

            <section className="room-hero">
                <img src={roomImage(room)} alt={room.name} />
                <div className="room-info">
                    <span className="badge"><TypeIcon size={16} /> {room.type}</span>
                    <h1>{room.name}</h1>
                    {room.description && <p className="muted">{room.description}</p>}

                    <dl className="stats">
                        <div><dt>Price</dt><dd>{room.hourlyRate} € / h</dd></div>
                        <div><dt>Stations</dt><dd>{room.stationCount}</dd></div>
                        <div><dt>Available</dt><dd>{room.activeStationCount}</dd></div>
                    </dl>
                    {!hasRole(user, 'Admin') && (
                        room.activeStationCount > 0 ? (
                            <button className="btn btn-primary btn-lg" onClick={handleReserve}>
                                <CalendarPlus size={18} /> Reserve in this room
                            </button>
                        ) : (
                            <p className="form-error">No stations available in this room right now.</p>
                        )
                    )}
                </div>
            </section>

            {room.games.length > 0 && (
                <section className="section">
                    <h2><Disc3 size={22} /> Games in this room</h2>
                    <ul className="chips">
                        {room.games.map(g => <li key={g.id} className="chip">{g.title}</li>)}
                    </ul>
                </section>
            )}

            <section className="section">
                <h2><TypeIcon size={22} /> Stations</h2>
                {room.stations.length === 0 ? (
                    <p className="muted">No stations in this room yet.</p>
                ) : (
                    <div className="tiles">
                        {room.stations.map(st => (
                            <Link key={st.id} to={`/rooms/${room.id}/stations/${st.id}`}
                                  className={st.isActive ? 'tile' : 'tile tile-off'}>
                                <span className="tile-top">
                                    {st.platform ? <Gamepad2 size={20} /> : <Cpu size={20} />}
                                    <span className={st.isActive ? 'dot dot-on' : 'dot'}
                                          aria-label={st.isActive ? 'Available' : 'Unavailable'} />
                                </span>
                                <strong>{st.name}</strong>
                                <small>{st.platform ? <Users size={12} /> : null} {stationSpec(st)}</small>
                            </Link>
                        ))}
                    </div>
                )}
            </section>
        </>
    )
}