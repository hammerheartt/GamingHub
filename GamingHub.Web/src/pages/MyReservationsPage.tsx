import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { CalendarPlus, ChevronLeft, ChevronRight, Clock, MapPin, XCircle } from 'lucide-react'
import { api, apiPaged, ApiError } from '../api/client'
import type { Reservation } from '../api/types'
import ErrorMessage from '../components/ErrorMessage'
import Modal from '../components/Modal'
import { formatSlot } from '../utils/format'

type Tab = 'upcoming' | 'history'
const HISTORY_PAGE_SIZE = 5

const isActive = (r: Reservation) => r.status === 'Upcoming' || r.status === 'Started'
const byStart = (a: Reservation, b: Reservation) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()

async function loadAllReservations() {
    const first = await apiPaged<Reservation>('/reservations?pageSize=50&pageNumber=1')
    const rest = await Promise.all(
        Array.from({ length: first.meta.totalPages - 1 }, (_, i) =>
            apiPaged<Reservation>(`/reservations?pageSize=50&pageNumber=${i + 2}`)))
    return [first, ...rest].flatMap(p => p.items)
}

function ReservationCard({ r, onCancel }: { r: Reservation; onCancel?: (r: Reservation) => void }) {
    const { day, time } = formatSlot(r.startTime, r.endTime)
    return (
        <li className="res-card">
            <div className="res-date">
                <strong>{day}</strong>
                <span><Clock size={14} /> {time}</span>
            </div>
            <div className="res-main">
                <Link to={`/rooms/${r.roomId}/stations/${r.stationId}`} className="res-station">
                    {r.stationName ?? `Station #${r.stationId}`}
                </Link>
                <span className="muted"><MapPin size={14} /> {r.roomName}</span>
            </div>
            <div className="res-side">
                <span className={`status status-${r.status.toLowerCase()}`}>{r.status}</span>
                <strong className="res-price">{r.totalPrice} €</strong>
                {onCancel && r.status === 'Upcoming' && (
                    <button className="btn btn-danger-ghost" onClick={() => onCancel(r)}>
                        <XCircle size={16} /> Cancel
                    </button>
                )}
            </div>
        </li>
    )
}

export default function MyReservationsPage() {
    const [items, setItems] = useState<Reservation[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [tab, setTab] = useState<Tab>('upcoming')
    const [historyPage, setHistoryPage] = useState(1)

    const [toCancel, setToCancel] = useState<Reservation | null>(null)
    const [cancelling, setCancelling] = useState(false)
    const [cancelError, setCancelError] = useState('')

    useEffect(() => {
        loadAllReservations()
            .then(setItems)
            .catch(() => setError('Could not load your reservations'))
            .finally(() => setLoading(false))
    }, [])

    function askCancel(r: Reservation) {
        setCancelError('')
        setToCancel(r)
    }

    async function confirmCancel() {
        if (!toCancel) return
        setCancelling(true)
        setCancelError('')
        try {
            const r = toCancel
            const updated = await api<Reservation>(
                `/rooms/${r.roomId}/stations/${r.stationId}/reservations/${r.id}`,
                { method: 'PATCH', body: { status: 'Cancelled' } })
            setItems(list => list.map(x => x.id === updated.id ? updated : x))
            setToCancel(null)
        } catch (err) {
            setCancelError(err instanceof ApiError ? err.message : 'Could not cancel. Try again.')
        } finally {
            setCancelling(false)
        }
    }

    if (loading) return null
    if (error) return <ErrorMessage message={error} />

    const upcoming = items.filter(isActive).sort(byStart)
    const history = items.filter(r => !isActive(r)).sort((a, b) => byStart(b, a))

    const historyPages = Math.max(1, Math.ceil(history.length / HISTORY_PAGE_SIZE))
    const page = Math.min(historyPage, historyPages)
    const historyShown = history.slice((page - 1) * HISTORY_PAGE_SIZE, page * HISTORY_PAGE_SIZE)

    const cancelSlot = toCancel && formatSlot(toCancel.startTime, toCancel.endTime)

    return (
        <>
            <div className="page-head">
                <h1>My reservations</h1>
                <Link to="/reserve" className="btn btn-primary"><CalendarPlus size={16} /> New reservation</Link>
            </div>

            <div className="tabs" role="tablist">
                <button role="tab" aria-selected={tab === 'upcoming'} className={tab === 'upcoming' ? 'tab active' : 'tab'}
                        onClick={() => setTab('upcoming')}>
                    Upcoming <span className="tab-count">{upcoming.length}</span>
                </button>
                <button role="tab" aria-selected={tab === 'history'} className={tab === 'history' ? 'tab active' : 'tab'}
                        onClick={() => setTab('history')}>
                    History <span className="tab-count">{history.length}</span>
                </button>
            </div>

            {tab === 'upcoming' && (
                upcoming.length === 0 ? (
                    <div className="empty">
                        <p className="muted">No upcoming reservations.</p>
                        <Link to="/rooms" className="btn btn-ghost">Browse rooms</Link>
                    </div>
                ) : (
                    <ul className="res-list">
                        {upcoming.map(r => <ReservationCard key={r.id} r={r} onCancel={askCancel} />)}
                    </ul>
                )
            )}

            {tab === 'history' && (
                history.length === 0 ? (
                    <div className="empty"><p className="muted">Nothing here yet.</p></div>
                ) : (
                    <>
                        <ul className="res-list">
                            {historyShown.map(r => <ReservationCard key={r.id} r={r} />)}
                        </ul>
                        {historyPages > 1 && (
                            <div className="pager-row">
                                <button className="pager-btn" onClick={() => setHistoryPage(page - 1)}
                                        disabled={page <= 1} aria-label="Previous page">
                                    <ChevronLeft size={22} />
                                </button>
                                <span className="pager-info">Page {page} of {historyPages}</span>
                                <button className="pager-btn" onClick={() => setHistoryPage(page + 1)}
                                        disabled={page >= historyPages} aria-label="Next page">
                                    <ChevronRight size={22} />
                                </button>
                            </div>
                        )}
                    </>
                )
            )}

            <Modal open={toCancel !== null} title="Cancel reservation?" onClose={() => setToCancel(null)}>
                {toCancel && cancelSlot && (
                    <dl className="spec-list">
                        <div><dt>Station</dt><dd>{toCancel.stationName}</dd></div>
                        <div><dt>When</dt><dd>{cancelSlot.day}, {cancelSlot.time}</dd></div>
                        <div><dt>Price</dt><dd>{toCancel.totalPrice} €</dd></div>
                    </dl>
                )}
                <p className="muted">This can't be undone. The time slot becomes free for others.</p>
                {cancelError && <p className="form-error" role="alert">{cancelError}</p>}
                <div className="modal-actions-split">
                    <button className="btn btn-danger" onClick={confirmCancel} disabled={cancelling}>
                        <XCircle size={16} /> {cancelling ? 'Cancelling…' : 'Yes, cancel'}
                    </button>
                    <button className="btn btn-ghost" onClick={() => setToCancel(null)}>Keep it</button>
                </div>
            </Modal>
        </>
    )
}