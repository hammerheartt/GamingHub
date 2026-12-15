import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ArrowLeft, CalendarPlus, CheckCircle2, CalendarCheck, Home } from 'lucide-react'
import { api, apiPaged, ApiError } from '../api/client'
import type { Reservation, Room, RoomDetails, ReservationSlot, Station, StationDetails } from '../api/types'
import Modal from '../components/Modal'
import { formatSlot, vilniusToDate, vilniusToday } from '../utils/format'

const HALF_HOUR = 30 * 60 * 1000
const MAX_BLOCKS = 24

const TIMES = Array.from({ length: 48 }, (_, i) =>
    `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`)

export default function ReservePage() {
    const [params] = useSearchParams()
    const fromRoom = params.get('roomId')
    const fromStation = params.get('stationId')
    const back = fromStation
        ? { to: `/rooms/${fromRoom}/stations/${fromStation}`, label: 'Back to station' }
        : fromRoom
            ? { to: `/rooms/${fromRoom}`, label: 'Back to room' }
            : { to: '/rooms', label: 'All rooms' }

    const [rooms, setRooms] = useState<Room[]>([])
    const [stations, setStations] = useState<Station[]>([])
    const [booked, setBooked] = useState<ReservationSlot[]>([])

    const [roomId, setRoomId] = useState(params.get('roomId') ?? '')
    const [stationId, setStationId] = useState(params.get('stationId') ?? '')
    const [date, setDate] = useState(vilniusToday())
    const [start, setStart] = useState('')
    const [end, setEnd] = useState('')
    const [agree, setAgree] = useState(false)
    const [now, setNow] = useState(() => Date.now())

    const [errors, setErrors] = useState<string[]>([])
    const [submitting, setSubmitting] = useState(false)
    const [created, setCreated] = useState<Reservation | null>(null)

    useEffect(() => {
        apiPaged<Room>('/rooms?pageSize=50')
            .then(res => setRooms(res.items))
            .catch(() => setErrors(['Could not load rooms.']))
    }, [])

    useEffect(() => {
        if (!roomId) return
        let ignore = false
        api<RoomDetails>(`/rooms/${roomId}/details`)
            .then(r => { if (!ignore) setStations(r.stations.filter(s => s.isActive)) })
            .catch(() => { if (!ignore) setErrors(['Could not load stations for this room.']) })
        return () => { ignore = true }
    }, [roomId])

    useEffect(() => {
        if (!roomId || !stationId) return
        let ignore = false
        api<StationDetails>(`/rooms/${roomId}/stations/${stationId}/details`)
            .then(s => { if (!ignore) setBooked(s.upcomingReservations) })
        return () => { ignore = true }
    }, [roomId, stationId])

    function changeRoom(id: string) {
        setRoomId(id)
        setStationId('')
        setStations([])
        setBooked([])
        setStart('')
        setEnd('')
        setNow(Date.now())
    }

    function changeStation(id: string) {
        setStationId(id)
        setBooked([])
        setStart('')
        setEnd('')
        setNow(Date.now())
    }

    // every 30-min block of the chosen day: is it free?
    const blocks = useMemo(() => {
        return TIMES.map(t => {
            const s = vilniusToDate(date, t).getTime()
            const e = s + HALF_HOUR
            const past = s <= now
            const taken = booked.some(b => s < new Date(b.endTime).getTime() && e > new Date(b.startTime).getTime())
            return { t, start: s, past, free: !past && !taken }
        })
    }, [date, booked, now])

    // end options: walk forward from start until a booked block or 12 h
    const endOptions = useMemo(() => {
        if (start === '') return []
        const options: { value: string; label: string }[] = []
        for (let i = Number(start); i < blocks.length && i - Number(start) < MAX_BLOCKS; i++) {
            if (!blocks[i].free) break
            const label = i + 1 < TIMES.length ? TIMES[i + 1] : '00:00 (next day)'
            options.push({ value: String(i), label })
        }
        return options
    }, [start, blocks])

    const room = rooms.find(r => String(r.id) === roomId)
    const station = stations.find(s => String(s.id) === stationId)
    const startMs = start !== '' ? blocks[Number(start)].start : 0
    const endMs = end !== '' ? blocks[Number(end)].start + HALF_HOUR : 0
    const hours = start !== '' && end !== '' ? (Number(end) - Number(start) + 1) / 2 : 0
    const price = room && hours ? (room.hourlyRate * hours).toFixed(2) : null

    const canSubmit = roomId && stationId && start !== '' && end !== '' && agree && !submitting

    async function handleSubmit(e: FormEvent) {
        e.preventDefault()
        setErrors([])
        setSubmitting(true)
        try {
            const res = await api<Reservation>(`/rooms/${roomId}/stations/${stationId}/reservations`, {
                method: 'POST',
                body: { startTime: new Date(startMs).toISOString(), endTime: new Date(endMs).toISOString() },
            })
            setCreated(res)
            setBooked(b => [...b, { startTime: res.startTime, endTime: res.endTime }])
            setStart('')
            setEnd('')
            setAgree(false)
        } catch (err) {
            if (err instanceof ApiError) {
                setErrors(err.errors ? Object.values(err.errors).flat() : [err.message])
            } else {
                setErrors(['Something went wrong. Try again.'])
            }
        } finally {
            setSubmitting(false)
        }
    }

    const done = created && formatSlot(created.startTime, created.endTime)

    return (
        <div className="reserve-page">
            <Link to={back.to} className="back-link"><ArrowLeft size={18} /> {back.label}</Link>
            <h1>Reserve a station</h1>

            <form className="form form-wide" onSubmit={handleSubmit} noValidate>
                <div className="field-row">
                    <div className="field">
                        <label htmlFor="room">Room</label>
                        <select id="room" value={roomId} onChange={e => changeRoom(e.target.value)}>
                            <option value="">Choose a room…</option>
                            {rooms.map(r => <option key={r.id} value={r.id}>{r.name} ({r.type}, {r.hourlyRate} €/h)</option>)}
                        </select>
                    </div>

                    <div className="field">
                        <label htmlFor="station">Station</label>
                        <select id="station" value={stationId} onChange={e => changeStation(e.target.value)} disabled={!roomId}>
                            <option value="">{roomId ? 'Choose a station…' : 'Pick a room first'}</option>
                            {stations.map(s => (
                                <option key={s.id} value={s.id}>{s.name}{s.platform ? ` (${s.platform})` : s.gpu ? ` (${s.gpu})` : ''}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="field">
                    <label htmlFor="date">Date</label>
                    <input id="date" type="date" value={date} min={vilniusToday()}
                           onChange={e => { setDate(e.target.value); setStart(''); setEnd(''); setNow(Date.now()) }} />
                </div>

                <div className="field-row">
                    <div className="field">
                        <label htmlFor="start">Start time</label>
                        <select id="start" value={start} disabled={!stationId}
                                onChange={e => { setStart(e.target.value); setEnd('') }}>
                            <option value="">{stationId ? 'Choose…' : 'Pick a station first'}</option>
                            {blocks.map((b, i) => b.past ? null : (
                                <option key={b.t} value={i} disabled={!b.free}>
                                    {b.t}{b.free ? '' : ' [reserved]'}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="field">
                        <label htmlFor="end">End time</label>
                        <select id="end" value={end} disabled={start === ''} onChange={e => setEnd(e.target.value)}>
                            <option value="">{start !== '' ? 'Choose…' : 'Pick a start first'}</option>
                            {endOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                        </select>
                    </div>
                </div>
                <p className="form-hint-left">Times are in Vilnius time. Max 12 hours.</p>

                <label className="checkbox">
                    <input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} />
                    I agree to the club rules and will arrive on time
                </label>

                <div className="summary">
                    <div>
                        <span>{hours ? `${hours} h` : 'No time selected'}</span>
                        {room && <small>{room.hourlyRate} € / h</small>}
                    </div>
                    <strong>{price ? `${price} €` : '—'}</strong>
                </div>

                {errors.length > 0 && (
                    <ul className="form-error" role="alert">
                        {errors.map(m => <li key={m}>{m}</li>)}
                    </ul>
                )}

                <button className="btn btn-primary btn-lg" disabled={!canSubmit}>
                    <CalendarPlus size={18} /> {submitting ? 'Reserving…' : 'Confirm reservation'}
                </button>
            </form>

            <Modal open={created !== null} title="" onClose={() => setCreated(null)}>
                <div className="confirm">
                    <span className="confirm-icon"><CheckCircle2 size={40} /></span>
                    <h2>You're booked!</h2>
                    <p className="muted">See you at GamingHub.</p>
                </div>

                {done && (
                    <dl className="spec-list">
                        <div><dt>Station</dt><dd>{station?.name}</dd></div>
                        <div><dt>Room</dt><dd>{room?.name}</dd></div>
                        <div><dt>Date</dt><dd>{done.day}</dd></div>
                        <div><dt>Time</dt><dd>{done.time}</dd></div>
                        <div className="spec-total"><dt>Total</dt><dd>{created?.totalPrice} €</dd></div>
                    </dl>
                )}

                <div className="modal-actions-split">
                    <Link to="/reservations" className="btn btn-primary"><CalendarCheck size={16} /> My reservations</Link>
                    <Link to="/" className="btn btn-ghost"><Home size={16} /> Home</Link>
                </div>
            </Modal>
        </div>
    )
}