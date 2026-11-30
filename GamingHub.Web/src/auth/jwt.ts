export type Role = 'Member' | 'Admin'

export type CurrentUser = {
    id: string
    userName: string
    roles: Role[]
}

const ROLE_CLAIM = 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role'
const NAME_CLAIM = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'

export function readUser(token: string): CurrentUser {
    let part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    part += '='.repeat((4 - part.length % 4) % 4)
    const payload = JSON.parse(atob(part))

    const role = payload[ROLE_CLAIM]
    const roles: Role[] = Array.isArray(role) ? role : role ? [role] : []

    return { id: payload.sub, userName: payload[NAME_CLAIM], roles }
}

export function hasRole(user: CurrentUser | null, role: Role): boolean {
    return !!user && user.roles.includes(role)
}