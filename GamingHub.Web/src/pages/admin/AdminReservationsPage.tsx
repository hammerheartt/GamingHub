import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Play, CheckCircle2, UserX, XCircle, Trash2, X } from 'lucide-react'
import { api, apiAll, apiPaged } from '../../api/client'
import type { Reservation, ReservationStatus, Room } from '../../api/types'
import { RESERVATION_STATUSES } from '../../api/types'
import ConfirmDialog from '../../components/ConfirmDialog'
import { errorMessages } from '../../utils/errors'
import { formatSlot, vilniusToday } from '../../utils/format'

const PAGE_SIZE = 10

type Action = { to: ReservationStatus; label: string; icon: typeof Play; danger?: boolean }

// mirrors AllowedTransitions in ReservationsController
const NEXT: Record<ReservationStatus, Action[]> = {
    Upcoming: [
        { to: 'Started', label: 'Start', icon: Play },
        { to: 'NoShow', label: 'No-show', icon: UserX, danger: true },
        { to: 'Cancelled', label: 'Cancel', icon: XCircle, danger: true },
    ],
    Started: [{ to: 'Finished', label: 'Finish', icon: CheckCircle2 }],
    Finished: [],
    Cancelled: [],
    NoShow: [],
}

export default function AdminReservationsPage() {
    const [rooms, setRooms] = useState<Room[]>([])
    const [items, setItems] = useState<Reservation[]>([])
    const [total, setTotal] = useState(0)
    const [totalPages, setTotalPages] = useState(1)
    const [loading, setLoading] = useState(true)

    const [date, setDate] = useState(vilniusToday())
    const [status, setStatus] = useState('')
    const [roomId, setRoomId] = useState('')
    const [page, setPage] = useState(1)
    const [reloadKey, setReloadKey] = useState(0)

    const [busyId, setBusyId] = useState<number | null>(null)
    const [actionError, setActionError] = useState('')
    const [toDelete, setToDelete] = useState<Reservation | null>(null)

    useEffect(() => {
        apiAll<Room>('/rooms').then(setRooms).catch(() => {})
    }, [])

    useEffect(() => {
        let ignore = false
        const qs = new URLSearchParams({ pageNumber: String(page), pageSize: String(PAGE_SIZE) })
        if (date) qs.set('date', date)
        if (status) qs.set('status', status)
        if (roomId) qs.set('roomId', roomId)

        apiPaged<Reservation>(`/reservations?${qs}`)
            .then(res => {
                if (ignore) return
                setItems(res.items)
                setTotal(res.meta.totalCount)
                setTotalPages(Math.max(1, res.meta.totalPages))
                if (page > 1 && res.items.length === 0) setPage(p => p - 1)
            })
            .catch(err => { if (!ignore) setActionError(errorMessages(err)[0]) })
            .finally(() => { if (!ignore) setLoading(false) })
        return () => { ignore = true }
    }, [date, status, roomId, page, reloadKey])

    function changeFilter(setter: (v: string) => void, value: string) {
        setter(value)
        setPage(1)
        setLoading(true)
        setActionError('')
    }

    function clearFilters() {
        setDate('')
        setStatus('')
        setRoomId('')
        setPage(1)
        setLoading(true)
    }

    function changePage(next: number) {
        setPage(next)
        setLoading(true)
    }

    async function changeStatus(r: Reservation, to: ReservationStatus) {
        setBusyId(r.id)
        setActionError('')
        try {
            const updated = await api<Reservation>(
                `/rooms/${r.roomId}/stations/${r.stationId}/reservations/${r.id}`,
                { method: 'PATCH', body: { status: to } })
            setItems(list => list.map(x => x.id === updated.id ? updated : x))
        } catch (err) {
            setActionError(errorMessages(err)[0])
        } finally {
            setBusyId(null)
        }
    }

    async function deleteReservation() {
        if (!toDelete) return
        const r = toDelete
        await api(`/rooms/${r.roomId}/stations/${r.stationId}/reservations/${r.id}`, { method: 'DELETE' })
        setLoading(true)
        setReloadKey(k => k + 1)
    }

    const filtered = date !== '' || status !== '' || roomId !== ''

    return (
        <>
            <div className="page-head">
                <h2>Reservations <span className="tab-count">{total}</span></h2>
            </div>

            <div className="admin-filters">
                <div className="field">
                    <label htmlFor="f-date">Date</label>
                    <input id="f-date" type="date" value={date} onChange={e => changeFilter(setDate, e.target.value)} />
                </div>
                <div className="field">
                    <label htmlFor="f-status">Status</label>
                    <select id="f-status" value={status} onChange={e => changeFilter(setStatus, e.target.value)}>
                        <option value="">All statuses</option>
                        {RESERVATION_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
                <div className="field">
                    <label htmlFor="f-room">Room</label>
                    <select id="f-room" value={roomId} onChange={e => changeFilter(setRoomId, e.target.value)}>
                        <option value="">All rooms</option>
                        {rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                    </select>
                </div>
                {filtered && (
                    <button className="btn btn-ghost" onClick={clearFilters}><X size={16} /> Show all</button>
                )}
            </div>

            {actionError && <p className="alert" role="alert">{actionError}</p>}

            {!loading && items.length === 0 ? (
                <div className="empty"><p className="muted">No reservations {filtered ? 'match these filters' : 'yet'}.</p></div>
            ) : (
                <table className={loading ? 'admin-table is-loading' : 'admin-table'}>
                    <thead>
                        <tr>
                            <th>When</th>
                            <th>Customer</th>
                            <th>Station</th>
                            <th>Price</th>
                            <th>Status</th>
                            <th><span className="sr-only">Actions</span></th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map(r => {
                            const { day, time } = formatSlot(r.startTime, r.endTime)
                            return (
                                <tr key={r.id}>
                                    <td data-label="When"><strong>{day}</strong><small className="cell-sub">{time}</small></td>
                                    <td data-label="Customer">{r.userName ?? '—'}</td>
                                    <td data-label="Station">
                                        {r.stationName ?? `#${r.stationId}`}
                                        <small className="cell-sub">{r.roomName}</small>
                                    </td>
                                    <td data-label="Price">{r.totalPrice} €</td>
                                    <td data-label="Status">
                                        <span className={`status status-${r.status.toLowerCase()}`}>{r.status}</span>
                                    </td>
                                    <td className="cell-actions">
                                        <div className="actions">
                                            {NEXT[r.status].map(a => (
                                                <button key={a.to} disabled={busyId === r.id}
                                                        className={a.danger ? 'btn btn-sm btn-danger-ghost' : 'btn btn-sm btn-ghost'}
                                                        onClick={() => changeStatus(r, a.to)}>
                                                    <a.icon size={14} /> {a.label}
                                                </button>
                                            ))}
                                            <button className="icon-btn icon-btn-danger" onClick={() => setToDelete(r)}
                                                    aria-label={`Delete reservation ${r.id}`} title="Delete">
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            )}

            {totalPages > 1 && (
                <div className="pager-row">
                    <button className="pager-btn" onClick={() => changePage(page - 1)} disabled={page <= 1 || loading} aria-label="Previous page">
                        <ChevronLeft size={22} />
                    </button>
                    <span className="pager-info">Page {page} of {totalPages}</span>
                    <button className="pager-btn" onClick={() => changePage(page + 1)} disabled={page >= totalPages || loading} aria-label="Next page">
                        <ChevronRight size={22} />
                    </button>
                </div>
            )}

            <ConfirmDialog open={toDelete !== null} title="Delete reservation?" onConfirm={deleteReservation} onClose={() => setToDelete(null)}>
                <p>This removes the record completely. To free the slot but keep history, use <strong>Cancel</strong> instead.</p>
            </ConfirmDialog>
        </>
    )
}