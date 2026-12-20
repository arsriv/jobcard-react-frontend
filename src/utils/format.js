export const priorities = ['LOW', 'MEDIUM', 'HIGH']
export function date(value) {
  return value
    ? new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
    : '—'
}
