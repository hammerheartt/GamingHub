export type RoomType = 'PC' | 'Console'
export type StationPlatform = 'PlayStation' | 'Xbox'
export type ReservationStatus = 'Upcoming' | 'Started' | 'Finished' | 'Cancelled' | 'NoShow'

export const RESERVATION_STATUSES: ReservationStatus[] = ['Upcoming', 'Started', 'Finished', 'Cancelled', 'NoShow']

export type Room = {
    id: number
    name: string
    type: RoomType
    description: string | null
    hourlyRate: number
}

export type Station = {
    id: number
    roomId: number
    name: string
    cpu: string | null
    gpu: string | null
    ramGb: number | null
    platform: StationPlatform | null
    seats: number | null
    screen: string | null
    isActive: boolean
}

export type Game = {
    id: number
    title: string
    genre: string
    publisher: string | null
    releaseDate: string | null
}

export type ReservationSlot = { startTime: string; endTime: string }

export type StationDetails = Omit<Station, 'roomId'> & {
    room: Room
    games: Game[]
    upcomingReservations: ReservationSlot[]
}

export type Reservation = {
    id: number
    userName: string | null
    stationId: number
    roomId: number
    stationName: string | null
    roomName: string | null
    userId: string
    startTime: string
    endTime: string
    totalPrice: number
    status: ReservationStatus
    createdAt: string
}

export type PaginationMetadata = {
    totalCount: number
    pageSize: number
    currentPage: number
    totalPages: number
    previousPageLink: string | null
    nextPageLink: string | null
}

export type RoomDetails = Room & {
    stationCount: number
    activeStationCount: number
    games: Game[]
    stations: Station[]
}