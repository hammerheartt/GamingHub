import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Disc3, Search, Building2, CalendarDays, X } from 'lucide-react'
import { apiPaged } from '../api/client'
import type { Game } from '../api/types'
import ErrorMessage from '../components/ErrorMessage'

const PAGE_SIZE = 12

export default function GamesPage() {
    const [games, setGames] = useState<Game[]>([])
    const [genres, setGenres] = useState<string[]>([])
    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [total, setTotal] = useState(0)

    const [searchInput, setSearchInput] = useState('')
    const [search, setSearch] = useState('')
    const [genre, setGenre] = useState('')

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    // genres for the dropdown (once)
    useEffect(() => {
        apiPaged<Game>('/games?pageSize=50')
            .then(res => setGenres([...new Set(res.items.map(g => g.genre))].sort()))
            .catch(() => {})
    }, [])

    // wait 400 ms after typing stops, then search
    useEffect(() => {
        const timer = setTimeout(() => setSearch(searchInput.trim()), 400)
        return () => clearTimeout(timer)
    }, [searchInput])

    useEffect(() => {
        let ignore = false
        const qs = new URLSearchParams({ pageNumber: String(page), pageSize: String(PAGE_SIZE) })
        if (search) qs.set('search', search)
        if (genre) qs.set('genre', genre)

        apiPaged<Game>(`/games?${qs}`)
            .then(res => {
                if (ignore) return
                setGames(res.items)
                setTotalPages(Math.max(1, res.meta.totalPages))
                setTotal(res.meta.totalCount)
            })
            .catch(() => { if (!ignore) setError('Could not load games') })
            .finally(() => { if (!ignore) setLoading(false) })
        return () => { ignore = true }
    }, [page, search, genre])

    function changeSearch(value: string) {
        setSearchInput(value)
        setPage(1)
        setLoading(true)
    }

    function changeGenre(value: string) {
        setGenre(value)
        setPage(1)
        setLoading(true)
    }

    function changePage(next: number) {
        setPage(next)
        setLoading(true)
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    function clearFilters() {
        setSearchInput('')
        setSearch('')
        setGenre('')
        setPage(1)
        setLoading(true)
    }

    if (error) return <ErrorMessage message={error} />

    const filtered = search !== '' || genre !== ''

    return (
        <>
            <h1>Games</h1>

            <div className="filters">
                <div className="field search-field">
                    <label htmlFor="search" className="sr-only">Search games</label>
                    <Search size={18} className="search-icon" aria-hidden="true" />
                    <input id="search" type="search" placeholder="Search by title…"
                           value={searchInput} onChange={e => changeSearch(e.target.value)} />
                </div>

                <div className="field">
                    <label htmlFor="genre" className="sr-only">Genre</label>
                    <select id="genre" value={genre} onChange={e => changeGenre(e.target.value)}>
                        <option value="">All genres</option>
                        {genres.map(g => <option key={g} value={g}>{g}</option>)}
                    </select>
                </div>

                {filtered && (
                    <button className="btn btn-ghost" onClick={clearFilters}><X size={16} /> Clear</button>
                )}
            </div>

            <p className="muted result-count" aria-live="polite">
                {loading ? '\u00a0' : `${total} ${total === 1 ? 'game' : 'games'}${filtered ? ' found' : ''}`}
            </p>

            {!loading && games.length === 0 ? (
                <div className="empty">
                    <p className="muted">No games match your search.</p>
                    <button className="btn btn-ghost" onClick={clearFilters}>Clear filters</button>
                </div>
            ) : (
                <ul className={loading ? 'game-grid is-loading' : 'game-grid'}>
                    {games.map(g => (
                        <li key={g.id} className="game-card">
                            <span className="game-icon"><Disc3 size={24} /></span>
                            <div className="game-body">
                                <h2>{g.title}</h2>
                                <span className="badge">{g.genre}</span>
                                <dl className="game-meta">
                                    {g.publisher && <div><dt><Building2 size={14} aria-label="Publisher" /></dt><dd>{g.publisher}</dd></div>}
                                    {g.releaseDate && <div><dt><CalendarDays size={14} aria-label="Released" /></dt><dd>{g.releaseDate.slice(0, 4)}</dd></div>}
                                </dl>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            {totalPages > 1 && (
                <div className="pager-row">
                    <button className="pager-btn" onClick={() => changePage(page - 1)}
                            disabled={page <= 1 || loading} aria-label="Previous page">
                        <ChevronLeft size={22} />
                    </button>
                    <span className="pager-info">Page {page} of {totalPages}</span>
                    <button className="pager-btn" onClick={() => changePage(page + 1)}
                            disabled={page >= totalPages || loading} aria-label="Next page">
                        <ChevronRight size={22} />
                    </button>
                </div>
            )}
        </>
    )
}