export function isCardDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false
  const date = new Date(value + 'T00:00:00Z')
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  )
}

export function cardCreationDate(uid: number | string) {
  if (typeof uid === 'string') {
    if (isCardDate(uid)) return uid
    if (/^\d+$/.test(uid)) uid = Number(uid)
  }
  const date = new Date(uid)
  if (!Number.isFinite(date.getTime())) return ''
  const year = String(date.getFullYear()).padStart(4, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const value = year + '-' + month + '-' + day
  return isCardDate(value) ? value : ''
}

export function formatCardDate(value: string) {
  return isCardDate(value) ? value.split('-').reverse().join('/') : ''
}
