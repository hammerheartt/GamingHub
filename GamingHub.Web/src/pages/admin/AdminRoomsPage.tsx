import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { Plus, Pencil, Trash2, Monitor, Gamepad2, LayoutGrid } from 'lucide-react'
import { api, apiPaged } from '../../api/client'
import type { Room, RoomType } from '../../api/types'
import Modal from '../../components/Modal'
import ConfirmDialog from '../../components/ConfirmDialog'
import ErrorMessage from '../../components/ErrorMessage'
import { errorMessages } from '../../utils/errors'

type RoomFormProps = { room: Room | null; onSaved: (room: Room) => void; onCancel: () => void }

function RoomForm({ room, onSaved, onCancel }: RoomFormProps) {
    const [name, setName] = useState(room?.name ?? '')
    const [type, setType] = useState<RoomType>(room?.type ?? 'PC')
    const [hourlyRate, setHourlyRate] = useState(room ? String(room.hourlyRate) : '')
    const [description, setDescription] = useState(room?.description ?? '')
    const [errors, setErrors] = useState<string[]>([])
    const [saving, setSaving] = useState(false)

    async function handleSubmit(e: FormEvent) {
        e.preventDefault()
        setErrors([])
        setSaving(true)
        const body = {
            name: name.trim(),
            type,
            description: description.trim() || null,
            hourlyRate: Number(hourlyRate),
        }
        try {
            const saved = room
                ? await api<Room>(`/rooms/${room.id}`, { method: 'PUT', body })
                : await api<Room>('/rooms', { method: 'POST', body })
            onSaved(saved)
        } catch (err) {
            setErrors(errorMessages(err))
        } finally {
            setSaving(false)
        }
    }

    return (
        <form className="admin-form" onSubmit={handleSubmit} noValidate>
            <div className="field">
                <label htmlFor="room-name">Name</label>
                <input id="room-name" value={name} onChange={e => setName(e.target.value)} maxLength={100} autoFocus />
            </div>

            <fieldset className="field radio-group">
                <legend>Type</legend>
                <div className="radio-cards">
                    {(['PC', 'Console'] as RoomType[]).map(t => (
                        <label key={t} className={type === t ? 'radio-card active' : 'radio-card'}>
                            <input type="radio" name="room-type" value={t} checked={type === t} onChange={() => setType(t)} />
                            {t === 'PC' ? <Monitor size={18} /> : <Gamepad2 size={18} />} {t}
                        </label>
                    ))}
                </div>
                {room && <small>The type can't be changed while the room has stations.</small>}
            </fieldset>

            <div className="field">
                <label htmlFor="room-rate">Hourly rate (€)</label>
                <input id="room-rate" type="number" min={0.01} max={1000} step={0.01}
                       value={hourlyRate} onChange={e => setHourlyRate(e.target.value)} />
            </div>

            <div className="field">
                <label htmlFor="room-desc">Description <small>(optional)</small></label>
                <textarea id="room-desc" rows={3} value={description} onChange={e => setDescription(e.target.value)} />
            </div>

            {errors.length > 0 && (
                <ul className="form-error" role="alert">{errors.map(m => <li key={m}>{m}</li>)}</ul>
            )}

            <div className="modal-actions-split">
                <button className="btn btn-primary" disabled={saving}>
                    {saving ? 'Saving…' : room ? 'Save changes' : 'Create room'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
            </div>
        </form>
    )
}

export default function AdminRoomsPage() {
    const [rooms, setRooms] = useState<Room[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [formOpen, setFormOpen] = useState(false)
    const [editing, setEditing] = useState<Room | null>(null)
    const [toDelete, setToDelete] = useState<Room | null>(null)

    useEffect(() => {
        apiPaged<Room>('/rooms?pageSize=50')
            .then(res => setRooms(res.items))
            .catch(() => setError('Could not load rooms'))
            .finally(() => setLoading(false))
    }, [])

    function openCreate() {
        setEditing(null)
        setFormOpen(true)
    }

    function openEdit(room: Room) {
        setEditing(room)
        setFormOpen(true)
    }

    function handleSaved(saved: Room) {
        setRooms(list => editing ? list.map(r => r.id === saved.id ? saved : r) : [...list, saved])
        setFormOpen(false)
    }

    async function deleteRoom() {
        if (!toDelete) return
        await api(`/rooms/${toDelete.id}`, { method: 'DELETE' })
        setRooms(list => list.filter(r => r.id !== toDelete.id))
    }

    if (loading) return null
    if (error) return <ErrorMessage message={error} />

    return (
        <>
            <div className="page-head">
                <h2>Rooms <span className="tab-count">{rooms.length}</span></h2>
                <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Add room</button>
            </div>

            <table className="admin-table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Type</th>
                        <th>Rate</th>
                        <th><span className="sr-only">Actions</span></th>
                    </tr>
                </thead>
                <tbody>
                    {rooms.map(r => (
                        <tr key={r.id}>
                            <td data-label="Name">
                                <strong>{r.name}</strong>
                                {r.description && <small className="cell-sub">{r.description}</small>}
                            </td>
                            <td data-label="Type">
                                <span className="badge">
                                    {r.type === 'Console' ? <Gamepad2 size={14} /> : <Monitor size={14} />} {r.type}
                                </span>
                            </td>
                            <td data-label="Rate">{r.hourlyRate} € / h</td>
                            <td className="cell-actions">
                                <div className="actions">
                                    <Link to={`/admin/rooms/${r.id}`} className="btn btn-ghost btn-sm">
                                        <LayoutGrid size={16} /> Stations
                                    </Link>
                                    <button className="icon-btn" onClick={() => openEdit(r)} aria-label={`Edit ${r.name}`} title="Edit">
                                        <Pencil size={18} />
                                    </button>
                                    <button className="icon-btn icon-btn-danger" onClick={() => setToDelete(r)} aria-label={`Delete ${r.name}`} title="Delete">
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <Modal open={formOpen} title={editing ? `Edit ${editing.name}` : 'New room'} onClose={() => setFormOpen(false)}>
                {formOpen && (
                    <RoomForm key={editing?.id ?? 'new'} room={editing}
                              onSaved={handleSaved} onCancel={() => setFormOpen(false)} />
                )}
            </Modal>

            <ConfirmDialog open={toDelete !== null} title="Delete room?" onConfirm={deleteRoom} onClose={() => setToDelete(null)}>
                <p><strong>{toDelete?.name}</strong> will be removed. Rooms with stations can't be deleted.</p>
            </ConfirmDialog>
        </>
    )
}