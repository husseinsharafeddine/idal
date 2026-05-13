import { sectorRequiresProjectCategory } from '../data/formOptions'

export function isValidNumberInput(value) {
  const normalizedValue = String(value).trim()

  if (normalizedValue === '') {
    return false
  }

  if (!/^\d+(\.\d+)?$/.test(normalizedValue)) {
    return false
  }

  const numericValue = Number(normalizedValue)

  return Number.isFinite(numericValue) && numericValue >= 0
}

export function sanitizeNumericInput(value) {
  return String(value).replace(/\D/g, '')
}

export function isFormComplete(formData) {
  const hasRequiredProjectCategory =
    !sectorRequiresProjectCategory(formData.sector) ||
    Boolean(formData.projectCategory)

  return Boolean(
    formData.sector &&
      hasRequiredProjectCategory &&
      formData.governorate &&
      formData.caza &&
      formData.municipalityId &&
      formData.geographicZoneResult &&
      formData.finalIpzZoneResult &&
      formData.finalIpzZone &&
      isValidNumberInput(formData.investmentValue) &&
      isValidNumberInput(formData.jobsCreated),
  )
}
