export interface EquipmentSettings {
  grinder: string
  machine: string
  temperatureCelsius: string
}

export const DEFAULT_EQUIPMENT_SETTINGS: EquipmentSettings = {
  grinder: '',
  machine: '',
  temperatureCelsius: '',
}
