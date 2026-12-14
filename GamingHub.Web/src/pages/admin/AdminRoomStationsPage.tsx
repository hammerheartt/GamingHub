import { useEffect, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft, Plus, Pencil, Trash2, Cpu, Gamepad2, Disc3 } from 'lucide-react'
import { api, apiPaged, apiAll, ApiError } from '../../api/client'
import type { Game, RoomDetails, Station, StationPlatform } from '../../api/types'
import Modal from '../../components/Modal'
import ConfirmDialog from '../../components/ConfirmDialog'
import ErrorMessage from '../../components/ErrorMessage'
import { errorMessages } from '../../utils/errors'

const PLATFORMS: StationPlatform[] = ['PlayStation', 'Xbox']

type FormProps = {
    roomId: string
    isPc: boolean
    station: Station | null
    allGames: Game[]
    onSaved: (s: Station) => void
    onCancel: () => void
}

function StationForm({ roomId, isPc, station, allGames, onSaved, onCancel }: FormProps) {
    const [form, setForm] = useState({
        name: station?.name ?? '',
        cpu: station?.cpu ?? '',
        gpu: station?.gpu ?? '',
        ramGb: station?.ramGb?.toString() ?? '',
        platform: station?.platform ?? '',
        seats: station?.seats?.toString() ?? '',
        screen: station?.screen ?? '',
        isActive: station?.isActive ?? true,
    })
    const [installed, setInstalled] = useState<Set<number>>(new Set())
    const [initial, setInitial] = useState<Set<number>>(new Set())
    const [gamesLoading, setGamesLoading] = useState(station !== null)
    const [errors, setErrors] = useState<string[]>([])
    const [saving, setSaving] = useState(false)
    const [createdId, setCreatedId] = useState<number | null>(null)

    useEffect(() => {
        if (!station) return
        apiPaged<Game>(`/rooms/${roomId}/stations/${station.id}/games?pageSize=50`)
            .then(res => {
                const ids = new Set(res.items.map(g => g.id))
                setInstalled(ids)
                setInitial(ids)
            })
            .finally(() => setGamesLoading(false))
    }, [roomId, station])

    function update(field: keyof typeof form, value: string | boolean) {
        setForm(f => ({ ...f, [field]: value }))
    }

    function toggleGame(id: number) {
        setInstalled(prev => {
            const next = new Set(prev)
            if (next.has(id)) next.delete(id)
            else next.add(id)
            return next
        })
    }

    async function handleSubmit(e: FormEvent) {
        e.preventDefault()
        setErrors([])
        setSaving(true)

        const body = {
            name: form.name.trim(),
            cpu: isPc ? form.cpu.trim() || null : null,
            gpu: isPc ? form.gpu.trim() || null : null,
            ramGb: isPc && form.ramGb ? Number(form.ramGb) : null,
            platform: !isPc && form.platform ? form.platform : null,
            seats: !isPc && form.seats ? Number(form.seats) : null,
            screen: form.screen.trim() || null,
            isActive: form.isActive,
        }

        try {
            const existingId = station?.id ?? createdId
            const saved = existingId
                ? await api<Station>(`/rooms/${roomId}/stations/${existingId}`, { method: 'PUT', body })
                : await api<Station>(`/rooms/${roomId}/stations`, { method: 'POST', body })
            if (!existingId) setCreatedId(saved.id)

            const toInstall = [...installed].filter(id => !initial.has(id))
            const toRemove = [...initial].filter(id => !installed.has(id))
            await Promise.all([
                ...toInstall.map(id => api(`/rooms/${roomId}/stations/${saved.id}/games/${id}`, { method: 'PUT' })),
                ...toRemove.map(id => api(`/rooms/${roomId}/stations/${saved.id}/games/${id}`, { method: 'DELETE' })),
            ])

            onSaved(saved)
        } catch (err) {
            setErrors(errorMessages(err))
        } finally {
            setSaving(false)
        }
    }

    return (
        <form className="admin-form" onSubmit={handleSubmit} noValidate>
            <div className="field-row">
                <div className="field">
                    <label htmlFor="st-name">Name</label>
                    <input id="st-name" value={form.name} onChange={e => update('name', e.target.value)} maxLength={50} autoFocus />
                </div>
                <div className="field">
                    <label htmlFor="st-screen">Screen <small>(optional)</small></label>
                    <input id="st-screen" value={form.screen} onChange={e => update('screen', e.target.value)}
                           placeholder={isPc ? '27" 240 Hz' : '65" 4K TV'} maxLength={100} />
                </div>
            </div>

            {isPc ? (
                <>
                    <div className="field-row">
                        <div className="field">
                            <label htmlFor="st-cpu">CPU</label>
                            <input id="st-cpu" value={form.cpu} onChange={e => update('cpu', e.target.value)} placeholder="Ryzen 7 7800X3D" />
                        </div>
                        <div className="field">
                            <label htmlFor="st-gpu">GPU</label>
                            <input id="st-gpu" value={form.gpu} onChange={e => update('gpu', e.target.value)} placeholder="RTX 4070" />
                        </div>
                    </div>
                    <div className="field">
                        <label htmlFor="st-ram">RAM (GB)</label>
                        <input id="st-ram" type="number" min={1} max={1024} value={form.ramGb} onChange={e => update('ramGb', e.target.value)} />
                    </div>
                </>
            ) : (
                <div className="field-row">
                    <div className="field">
                        <label htmlFor="st-platform">Platform</label>
                        <select id="st-platform" value={form.platform} onChange={e => update('platform', e.target.value)}>
                            <option value="">Choose…</option>
                            {PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
                        </select>
                    </div>
                    <div className="field">
                        <label htmlFor="st-seats">Seats</label>
                        <input id="st-seats" type="number" min={1} max={10} value={form.seats} onChange={e => update('seats', e.target.value)} />
                    </div>
                </div>
            )}

            <label className="switch">
                <input type="checkbox" checked={form.isActive} onChange={e => update('isActive', e.target.checked)} />
                <span className="switch-track" aria-hidden="true" />
                Active (can be reserved)
            </label>

            <fieldset className="field radio-group">
                <legend><Disc3 size={16} /> Installed games</legend>
                {gamesLoading ? (
                    <small>Loading…</small>
                ) : allGames.length === 0 ? (
                    <small>No games yet. Add some in the Games tab.</small>
                ) : (
                    <div className="check-list">
                        {allGames.map(g => (
                            <label key={g.id} className={installed.has(g.id) ? 'check-chip active' : 'check-chip'}>
                                <input type="checkbox" checked={installed.has(g.id)} onChange={() => toggleGame(g.id)} />
                                {g.title}
                            </label>
                        ))}
                    </div>
                )}
            </fieldset>

            {errors.length > 0 && (
                <ul className="form-error" role="alert">{errors.map(m => <li key={m}>{m}</li>)}</ul>
            )}

            <div className="modal-actions-split">
                <button className="btn btn-primary" disabled={saving || gamesLoading}>
                    {saving ? 'Saving…' : station ? 'Save changes' : 'Create station'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
            </div>
        </form>
    )
}

function specs(st: Station) {
    if (st.platform) return `${st.platform} · ${st.seats ?? '?'} seats`
    return [st.cpu, st.gpu, st.ramGb && `${st.ramGb} GB`].filter(Boolean).join(' · ')
}

export default function AdminRoomStationsPage() {
    const { roomId = '' } = useParams()
    const [room, setRoom] = useState<RoomDetails | null>(null)
    const [stations, setStations] = useState<Station[]>([])
    const [allGames, setAllGames] = useState<Game[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    
    const [formOpen, setFormOpen] = useState(false)
    const [editing, setEditing] = useState<Station | null>(null)
    const [toDelete, setToDelete] = useState<Station | null>(null)

    useEffect(() => {
        Promise.all([
            api<RoomDetails>(`/rooms/${roomId}/details`),
            apiAll<Game>('/games'),
        ])
            .then(([r, g]) => { setRoom(r); setStations(r.stations); setAllGames(g) })
            .catch(e => setError(e instanceof ApiError && e.status === 404 ? 'Room not found' : 'Could not load the room'))
            .finally(() => setLoading(false))
    }, [roomId])

    function openCreate() {
        setEditing(null)
        setFormOpen(true)
    }

    function openEdit(st: Station) {
        setEditing(st)
        setFormOpen(true)
    }

    function handleSaved(saved: Station) {
        setStations(list => editing ? list.map(s => s.id === saved.id ? saved : s) : [...list, saved])
        setFormOpen(false)
    }

    async function deleteStation() {
        if (!toDelete) return
        await api(`/rooms/${roomId}/stations/${toDelete.id}`, { method: 'DELETE' })
        setStations(list => list.filter(s => s.id !== toDelete.id))
    }

    if (loading) return null
    if (error || !room) return <ErrorMessage message={error} backTo="/admin/rooms" backLabel="All rooms" />

    const isPc = room.type === 'PC'

    return (
        <>
            <Link to="/admin/rooms" className="back-link"><ArrowLeft size={18} /> All rooms</Link>

            <div className="page-head">
                <h2>
                    {isPc ? <Cpu size={22} /> : <Gamepad2 size={22} />} {room.name}
                    <span className="tab-count">{stations.length}</span>
                </h2>
                <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Add station</button>
            </div>

            {stations.length === 0 ? (
                <div className="empty"><p className="muted">No stations in this room yet.</p></div>
            ) : (
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Specs</th>
                            <th>Status</th>
                            <th><span className="sr-only">Actions</span></th>
                        </tr>
                    </thead>
                    <tbody>
                        {stations.map(st => (
                            <tr key={st.id}>
                                <td data-label="Name"><strong>{st.name}</strong></td>
                                <td data-label="Specs">
                                    {specs(st) || '—'}
                                    {st.screen && <small className="cell-sub">{st.screen}</small>}
                                </td>
                                <td data-label="Status">
                                    <span className="status-inline">
                                        <span className={st.isActive ? 'dot dot-on' : 'dot'} aria-hidden="true" />
                                        {st.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </td>
                                <td className="cell-actions">
                                    <div className="actions">
                                        <button className="icon-btn" onClick={() => openEdit(st)} aria-label={`Edit ${st.name}`} title="Edit">
                                            <Pencil size={18} />
                                        </button>
                                        <button className="icon-btn icon-btn-danger" onClick={() => setToDelete(st)} aria-label={`Delete ${st.name}`} title="Delete">
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            <Modal open={formOpen} wide title={editing ? `Edit ${editing.name}` : `New station in ${room.name}`} onClose={() => setFormOpen(false)}>
                {formOpen && (
                    <StationForm key={editing?.id ?? 'new'} roomId={roomId} isPc={isPc} station={editing}
                                 allGames={allGames} onSaved={handleSaved} onCancel={() => setFormOpen(false)} />
                )}
            </Modal>

            <ConfirmDialog open={toDelete !== null} title="Delete station?" onConfirm={deleteStation} onClose={() => setToDelete(null)}>
                <p><strong>{toDelete?.name}</strong> will be removed. Stations with upcoming reservations can't be deleted.</p>
            </ConfirmDialog>
        </>
    )
}