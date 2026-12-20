export const pageSizes = [6, 9, 12, 30] as const
export type PageSize = (typeof pageSizes)[number]
const key = 'gamecards_cards_per_page'

export function readPageSize(): PageSize {
  const value = Number(localStorage.getItem(key))
  return pageSizes.find((size) => size === value) ?? 6
}

export function storePageSize(size: PageSize) {
  localStorage.setItem(key, String(size))
}
