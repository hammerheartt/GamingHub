import { ApiError } from '../api/client'

export function errorMessages(err: unknown): string[] {
    if (err instanceof ApiError) return err.errors ? Object.values(err.errors).flat() : [err.message]
    return ['Something went wrong. Try again.']
}