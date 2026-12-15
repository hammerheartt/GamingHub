import type { Room, Station } from '../api/types'

const ROOM_IMAGES: Record<number, string> = {
    1: '/images/pc-room.jpg',
    2: '/images/hero.jpg',
    3: '/images/sofa-lounge.jpg',
    4: '/images/private-room.jpg',
    9: '/images/pc-neon.jpg',
    10: '/images/pc-arena-2.jpg',
}

export function roomImage(room: Pick<Room, 'id' | 'type'>) {
    return ROOM_IMAGES[room.id] ?? (room.type === 'Console' ? '/images/console-room.jpg' : '/images/pc-room.jpg')
}

export function stationImage(st: Pick<Station, 'platform' | 'gpu'>) {
    if (st.platform === 'PlayStation') return '/images/ps5.jpg'
    if (st.platform === 'Xbox') return '/images/xbox.jpg'
    const gpu = st.gpu?.toLowerCase() ?? ''
    if (gpu.includes('radeon') || gpu.includes('amd') || gpu.includes('rx ')) return '/images/pc-amd.jpg'
    if (gpu.includes('rtx') || gpu.includes('gtx') || gpu.includes('nvidia')) return '/images/pc-nvidia.jpg'
    return '/images/pc-room.jpg'
}