import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft, Monitor, Gamepad2 } from 'lucide-react'
import { api, apiPaged, ApiError } from '../api/client'
import type { Room, Station } from '../api/types'

export default function RoomStationsPage() {
    const { roomId } = useParams()
    const [room, setRoom] = useState<Room | null>(null)
    const [stations, setStations] = useState<Station[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        Promise.all([
            api<Room>(`/rooms/${roomId}`),
            apiPaged<Station>(`/rooms/${roomId}/stations?pageSize=50`),
        ])
            .then(([r, s]) => { setRoom(r); setStations(s.items) })
            .catch(e => setError(e instanceof ApiError && e.status == 404 ? 'Room not found' : 'Could not load stations'))
            .finally(() => setLoading(false))
    }, [roomId])

    if (loading) return null
    if (error || !room) return (
    <>
        <Link to="/rooms" className="back-link"><ArrowLeft size={18} /> All rooms</Link>
        <p className="form-error" role="alert">{error}</p>
    </>
)

    return (
        <>
            <Link to="/rooms" className="back-link"><ArrowLeft size={18} /> All rooms</Link>
            <h1>{room.name}</h1>
            <p className="muted">{room.description}</p>

            <div className="grid">
                {stations.map(st => (
                    <Link key={st.id} to={`/rooms/${roomId}/stations/${st.id}`} className="card card-link">
                        <span className="badge">
                            {st.platform ? <Gamepad2 size={16} /> : <Monitor size={16} />}
                            {st.platform ?? 'PC'}
                        </span>
                        <h2>{st.name}</h2>
                        {st.platform
                            ? <p>{st.seats} seats</p>
                            : <p>{st.cpu} · {st.gpu} · {st.ramGb} GB RAM</p>}
                        {!st.isActive && <p className="form-error">Currently unavailable</p>}
                    </Link>
                ))}
                {stations.length === 0 && <p className="muted">No stations in this room yet.</p>}
            </div>
        </>
    )
}