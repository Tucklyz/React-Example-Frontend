import { ApiRequestError } from '../api'

export function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function errorToText(err: unknown) {
  if (err instanceof ApiRequestError) {
    return err.detail ? `${err.message} — ${err.detail}` : err.message
  }
  if (err instanceof Error) return err.message
  return 'Unknown error'
}

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}
