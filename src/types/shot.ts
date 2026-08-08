export interface Shot {
  id: string
  beanId: string
  createdAt: string
  doseGrams: number
  grindClicks: number
  shotTimeSec: number
  outputGrams: number
  rating: number
  notes?: string
  grinderId?: string
  machineId?: string
  /** Celsius degrees as "93" or preset as "low" | "med" | "high" */
  temperature?: string
}
