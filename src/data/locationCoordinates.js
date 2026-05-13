import { locations } from './locations'

export const LEBANON_CENTER = { lat: 33.8547, lng: 35.8623 }

export const zoneDefaultCoordinates = {
  A: { lat: 33.9, lng: 35.475 },
  B: { lat: 34.05, lng: 35.65 },
  C: { lat: 33.78, lng: 35.9 },
}

const governorateDefaultCoordinates = {
  Akkar: { lat: 34.54, lng: 36.08 },
  'Baalbek-Hermel': { lat: 34.2, lng: 36.28 },
  Beirut: { lat: 33.8989, lng: 35.5124 },
  Bekaa: { lat: 33.85, lng: 35.96 },
  'Mount Lebanon': { lat: 33.92, lng: 35.68 },
  Nabatieh: { lat: 33.38, lng: 35.48 },
  North: { lat: 34.35, lng: 35.85 },
  South: { lat: 33.5, lng: 35.38 },
}

function normalizeLocationName(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[-_/]+/g, ' ')
    .replace(/\s+/g, ' ')
}

function isFiniteCoordinate(value) {
  return Number.isFinite(Number(value))
}

function getCoordinatesFromLocation(location) {
  if (
    location &&
    isFiniteCoordinate(location.lat) &&
    isFiniteCoordinate(location.lng)
  ) {
    return {
      lat: Number(location.lat),
      lng: Number(location.lng),
    }
  }

  return null
}

function findMunicipalityRecord({ governorate, caza, municipalityName }) {
  const normalizedGovernorate = normalizeLocationName(governorate)
  const normalizedCaza = normalizeLocationName(caza)
  const normalizedMunicipality = normalizeLocationName(municipalityName)

  if (!normalizedMunicipality) {
    return null
  }

  return (
    locations.find(
      (location) =>
        normalizeLocationName(location.nameEn) === normalizedMunicipality &&
        (!normalizedGovernorate ||
          normalizeLocationName(location.governorateDisplayEn) ===
            normalizedGovernorate) &&
        (!normalizedCaza ||
          normalizeLocationName(location.cazaDisplayEn) === normalizedCaza),
    ) ?? null
  )
}

function getAverageCoordinates(records) {
  const coordinateRecords = records.filter(
    (record) => isFiniteCoordinate(record.lat) && isFiniteCoordinate(record.lng),
  )

  if (!coordinateRecords.length) {
    return null
  }

  const totals = coordinateRecords.reduce(
    (sum, record) => ({
      lat: sum.lat + Number(record.lat),
      lng: sum.lng + Number(record.lng),
    }),
    { lat: 0, lng: 0 },
  )

  return {
    lat: totals.lat / coordinateRecords.length,
    lng: totals.lng / coordinateRecords.length,
  }
}

function getCazaCoordinates({ governorate, caza }) {
  const normalizedGovernorate = normalizeLocationName(governorate)
  const normalizedCaza = normalizeLocationName(caza)

  if (!normalizedCaza) {
    return null
  }

  return getAverageCoordinates(
    locations.filter(
      (location) =>
        normalizeLocationName(location.cazaDisplayEn) === normalizedCaza &&
        (!normalizedGovernorate ||
          normalizeLocationName(location.governorateDisplayEn) ===
            normalizedGovernorate),
    ),
  )
}

export function findLocationCoordinates({
  governorate,
  caza,
  municipality,
  municipalityName,
  zone,
}) {
  const municipalityCoordinates = getCoordinatesFromLocation(municipality)

  if (municipalityCoordinates) {
    return {
      coordinates: municipalityCoordinates,
      source: 'municipality',
      label: municipality.nameEn ?? municipalityName ?? 'Selected municipality',
    }
  }

  const municipalityRecord = findMunicipalityRecord({
    governorate,
    caza,
    municipalityName,
  })
  const municipalityRecordCoordinates =
    getCoordinatesFromLocation(municipalityRecord)

  if (municipalityRecordCoordinates) {
    return {
      coordinates: municipalityRecordCoordinates,
      source: 'municipality',
      label: municipalityRecord.nameEn ?? municipalityName,
    }
  }

  const cazaCoordinates = getCazaCoordinates({ governorate, caza })

  if (cazaCoordinates) {
    return {
      coordinates: cazaCoordinates,
      source: 'caza',
      label: caza ?? 'Selected caza',
    }
  }

  const governorateCoordinates =
    governorateDefaultCoordinates[governorate] ?? null

  if (governorateCoordinates) {
    return {
      coordinates: governorateCoordinates,
      source: 'governorate',
      label: governorate,
    }
  }

  const zoneCoordinates = zoneDefaultCoordinates[zone] ?? null

  if (zoneCoordinates) {
    return {
      coordinates: zoneCoordinates,
      source: 'zone',
      label: zone ? `Zone ${zone}` : 'Selected zone',
    }
  }

  return {
    coordinates: LEBANON_CENTER,
    source: 'country',
    label: 'Lebanon',
  }
}
