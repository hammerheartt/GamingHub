import { useEffect, useState } from 'react'
import { apiPaged } from './api/client'
import type { Room } from './api/types'
import { useAuth } from './auth/AuthContext'

export default function App() {
    const { user, login, logout } = useAuth()
    const [rooms, setRooms] = useState<Room[]>([])
    const [error, setError] = useState('')

    useEffect(() => {
        apiPaged<Room>('/rooms')
            .then(res => setRooms(res.items))
            .catch(e => setError(e.message))
    }, [])

    return (
        <div style={{ padding: 24 }}>
            <h1>GamingHub test</h1>
            <p>User: {user ? `${user.userName} (${user.roles.join(', ')})` : 'guest'}</p>
            {user
                ? <button onClick={logout}>Logout</button>
                : <button onClick={() => login('admin', 'Admin123!')}>Login as admin</button>}
            {error && <p style={{ color: 'red' }}>{error}</p>}
            <ul>{rooms.map(r => <li key={r.id}>{r.name} ({r.type}), {r.hourlyRate} €/h</li>)}</ul>
        </div>
    )
}