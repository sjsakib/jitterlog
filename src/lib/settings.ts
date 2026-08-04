import {
  DEFAULT_EQUIPMENT_SETTINGS,
  type EquipmentSettings,
} from '../types/settings'

const EQUIPMENT_KEY = 'equipmentSettings'

export function getEquipmentSettings(): EquipmentSettings {
  try {
    const raw = localStorage.getItem(EQUIPMENT_KEY)
    if (!raw) return { ...DEFAULT_EQUIPMENT_SETTINGS }
    return { ...DEFAULT_EQUIPMENT_SETTINGS, ...JSON.parse(raw) }
  } catch {
    return { ...DEFAULT_EQUIPMENT_SETTINGS }
  }
}

export function setEquipmentSettings(settings: EquipmentSettings): void {
  localStorage.setItem(EQUIPMENT_KEY, JSON.stringify(settings))
}
