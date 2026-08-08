export interface Grinder {
  id: string
  name: string
  brand?: string
  createdAt: string
}

export function grinderLabel(grinder: Grinder): string {
  return grinder.brand ? `${grinder.brand} ${grinder.name}` : grinder.name
}
