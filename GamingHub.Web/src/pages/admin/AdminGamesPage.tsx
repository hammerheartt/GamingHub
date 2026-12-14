import { useEffect, useState, type FormEvent } from 'react'
import { Plus, Pencil, Trash2, Search } from 'lucide-react'
import { api, apiAll } from '../../api/client'
import type { Game } from '../../api/types'
import Modal from '../../components/Modal'
import ConfirmDialog from '../../components/ConfirmDialog'
import ErrorMessage from '../../components/ErrorMessage'
import { errorMessages } from '../../utils/errors'

type FormProps = { game: Game | null; genres: string[]; onSaved: (g: Game) => void; onCancel: () => void }

function GameForm({ game, genres, onSaved, onCancel }: FormProps) {
    const [title, setTitle] = useState(game?.title ?? '')
    const [genre, setGenre] = useState(game?.genre ?? '')
    const [publisher, setPublisher] = useState(game?.publisher ?? '')
    const [releaseDate, setReleaseDate] = useState(game?.releaseDate ?? '')
    const [errors, setErrors] = useState<string[]>([])
    const [saving, setSaving] = useState(false)

    async function handleSubmit(e: FormEvent) {
        e.preventDefault()
        setErrors([])
        setSaving(true)
        const body = {
            title: title.trim(),
            genre: genre.trim(),
            publisher: publisher.trim() || null,
            releaseDate: releaseDate || null,
        }
        try {
            const saved = game
                ? await api<Game>(`/games/${game.id}`, { method: 'PUT', body })
                : await api<Game>('/games', { method: 'POST', body })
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
                <label htmlFor="game-title">Title</label>
                <input id="game-title" value={title} onChange={e => setTitle(e.target.value)} maxLength={150} autoFocus />
            </div>

            <div className="field-row">
                <div className="field">
                    <label htmlFor="game-genre">Genre</label>
                    <input id="game-genre" list="genre-options" value={genre}
                           onChange={e => setGenre(e.target.value)} maxLength={50} placeholder="Shooter" />
                    <datalist id="genre-options">
                        {genres.map(g => <option key={g} value={g} />)}
                    </datalist>
                </div>
                <div className="field">
                    <label htmlFor="game-release">Release date <small>(optional)</small></label>
                    <input id="game-release" type="date" value={releaseDate} onChange={e => setReleaseDate(e.target.value)} />
                </div>
            </div>

            <div className="field">
                <label htmlFor="game-publisher">Publisher <small>(optional)</small></label>
                <input id="game-publisher" value={publisher} onChange={e => setPublisher(e.target.value)} maxLength={100} />
            </div>

            {errors.length > 0 && (
                <ul className="form-error" role="alert">{errors.map(m => <li key={m}>{m}</li>)}</ul>
            )}

            <div className="modal-actions-split">
                <button className="btn btn-primary" disabled={saving}>
                    {saving ? 'Saving…' : game ? 'Save changes' : 'Add game'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
            </div>
        </form>
    )
}

export default function AdminGamesPage() {
    const [games, setGames] = useState<Game[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [query, setQuery] = useState('')

    const [formOpen, setFormOpen] = useState(false)
    const [editing, setEditing] = useState<Game | null>(null)
    const [toDelete, setToDelete] = useState<Game | null>(null)

    useEffect(() => {
        apiAll<Game>('/games')
            .then(setGames)
            .catch(() => setError('Could not load games'))
            .finally(() => setLoading(false))
    }, [])

    function openCreate() {
        setEditing(null)
        setFormOpen(true)
    }

    function openEdit(g: Game) {
        setEditing(g)
        setFormOpen(true)
    }

    function handleSaved(saved: Game) {
        setGames(list => {
            const next = editing ? list.map(g => g.id === saved.id ? saved : g) : [...list, saved]
            return next.sort((a, b) => a.title.localeCompare(b.title))
        })
        setFormOpen(false)
    }

    async function deleteGame() {
        if (!toDelete) return
        await api(`/games/${toDelete.id}`, { method: 'DELETE' })
        setGames(list => list.filter(g => g.id !== toDelete.id))
    }

    if (loading) return null
    if (error) return <ErrorMessage message={error} />

    const genres = [...new Set(games.map(g => g.genre))].sort()
    const q = query.trim().toLowerCase()
    const shown = q
        ? games.filter(g => g.title.toLowerCase().includes(q) || g.genre.toLowerCase().includes(q))
        : games

    return (
        <>
            <div className="page-head">
                <h2>Games <span className="tab-count">{games.length}</span></h2>
                <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Add game</button>
            </div>

            <div className="field search-field admin-search">
                <label htmlFor="admin-game-search" className="sr-only">Filter games</label>
                <Search size={18} className="search-icon" aria-hidden="true" />
                <input id="admin-game-search" type="search" placeholder="Filter by title or genre…"
                       value={query} onChange={e => setQuery(e.target.value)} />
            </div>

            {shown.length === 0 ? (
                <div className="empty"><p className="muted">{q ? 'No games match.' : 'No games yet.'}</p></div>
            ) : (
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Title</th>
                            <th>Genre</th>
                            <th>Publisher</th>
                            <th>Released</th>
                            <th><span className="sr-only">Actions</span></th>
                        </tr>
                    </thead>
                    <tbody>
                        {shown.map(g => (
                            <tr key={g.id}>
                                <td data-label="Title"><strong>{g.title}</strong></td>
                                <td data-label="Genre"><span className="badge">{g.genre}</span></td>
                                <td data-label="Publisher">{g.publisher ?? '—'}</td>
                                <td data-label="Released">{g.releaseDate ?? '—'}</td>
                                <td className="cell-actions">
                                    <div className="actions">
                                        <button className="icon-btn" onClick={() => openEdit(g)} aria-label={`Edit ${g.title}`} title="Edit">
                                            <Pencil size={18} />
                                        </button>
                                        <button className="icon-btn icon-btn-danger" onClick={() => setToDelete(g)} aria-label={`Delete ${g.title}`} title="Delete">
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            <Modal open={formOpen} title={editing ? `Edit ${editing.title}` : 'New game'} onClose={() => setFormOpen(false)}>
                {formOpen && (
                    <GameForm key={editing?.id ?? 'new'} game={editing} genres={genres}
                              onSaved={handleSaved} onCancel={() => setFormOpen(false)} />
                )}
            </Modal>

            <ConfirmDialog open={toDelete !== null} title="Delete game?" onConfirm={deleteGame} onClose={() => setToDelete(null)}>
                <p><strong>{toDelete?.title}</strong> will be removed and uninstalled from every station.</p>
            </ConfirmDialog>
        </>
    )
}