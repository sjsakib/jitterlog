export function brewRatio(doseGrams: number, outputGrams: number): number | null {
  if (doseGrams <= 0 || outputGrams <= 0) return null
  return outputGrams / doseGrams
}

export function formatRatio(doseGrams: number, outputGrams: number): string | null {
  const ratio = brewRatio(doseGrams, outputGrams)
  if (ratio === null) return null
  return `1:${ratio.toFixed(1)}`
}
