import type { Room } from '../api/types'

const ROOM_IMAGES: Record<number, string> = {
    1: '/images/pc-room.jpg',
    2: '/images/hero.jpg',
    3: '/images/console-room.jpg',
    4: '/images/ps5.jpg',
}

export function roomImage(room: Pick<Room, 'id' | 'type'>) {
    return ROOM_IMAGES[room.id] ?? (room.type === 'Console' ? '/images/console-room.jpg' : '/images/pc-room.jpg')
}