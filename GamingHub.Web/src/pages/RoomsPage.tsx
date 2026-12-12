import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Monitor, Gamepad2, ChevronLeft, ChevronRight } from 'lucide-react'
import { apiPaged } from '../api/client'
import type { Room } from '../api/types'
import ErrorMessage from '../components/ErrorMessage'
    
const PAGE_SIZE = 3

const ROOM_IMAGES: Record<number, string> = {
    1: '/images/pc-room.jpg',
    2: '/images/hero.jpg',
    3: '/images/console-room.jpg',
    4: '/images/ps5.jpg',
}

function roomImage(room: Room) {
    return ROOM_IMAGES[room.id] ?? (room.type === 'Console' ? '/images/console-room.jpg' : '/images/pc-room.jpg')
}

export default function RoomsPage() {
    const [rooms, setRooms] = useState<Room[]>([])
    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        apiPaged<Room>(`/rooms?pageNumber=${page}&pageSize=${PAGE_SIZE}`)
            .then(res => { setRooms(res.items); setTotalPages(res.meta.totalPages) })
            .catch(() => setError('Could not load rooms'))
            .finally(() => setLoading(false))
    }, [page])

    function changePage(next: number) {
        setLoading(true)
        setPage(next)
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    if (error) return <ErrorMessage message={error} />

    return (
        <>
            <h1>Rooms</h1>
            <div className="pager">
                <button className="pager-btn pager-prev" onClick={() => changePage(page - 1)}
                        disabled={page <= 1 || loading} aria-label="Previous rooms">
                    <ChevronLeft size={28} />
                </button>

                <div className="grid pager-items">
                    {rooms.map(room => (
                        <Link key={room.id} to={`/rooms/${room.id}`} className="card card-link">
                            <img className="card-img" src={roomImage(room)} alt={room.name} />
                            <span className="badge">
                                {room.type === 'Console' ? <Gamepad2 size={16} /> : <Monitor size={16} />}
                                {room.type}
                            </span>
                            <h2>{room.name}</h2>
                            {room.description && <p>{room.description}</p>}
                            <p className="price">{room.hourlyRate} € / h</p>
                        </Link>
                    ))}
                </div>

                <button className="pager-btn pager-next" onClick={() => changePage(page + 1)}
                        disabled={page >= totalPages || loading} aria-label="Next rooms">
                    <ChevronRight size={28} />
                </button>
            </div>
            <p className="pager-info">Page {page} of {totalPages}</p>
        </>
    )
}