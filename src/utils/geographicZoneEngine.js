import { zoneReferencePoints } from '../data/zoneReferencePoints.js'
import { distanceKm } from './distance.js'

const REVIEW_NOTE =
  'This municipality is near a corridor boundary and may require IDAL confirmation.'

const referencePointKeys = {
  beirutLighthouseKm: 'beirut_lighthouse',
  zahleCenterKm: 'zahle_center',
  saidaSeaCastleKm: 'saida_sea_castle',
  sourOldLighthouseKm: 'sour_old_lighthouse',
  tripoliCitadelKm: 'tripoli_citadel',
}

function isValidCoordinate(value) {
  return Number.isFinite(Number(value))
}

function roundDistance(value) {
  return value === null ? null : Number(value.toFixed(2))
}

function buildDistances(municipality) {
  return Object.fromEntries(
    Object.entries(referencePointKeys).map(([distanceKey, referencePointId]) => [
      distanceKey,
      roundDistance(
        distanceKm(municipality, zoneReferencePoints[referencePointId]),
      ),
    ]),
  )
}

function getConfidenceAndNotes(municipality, defaultConfidence = 'High') {
  if (municipality?.zoneConfidence === 'Review') {
    return {
      confidence: 'Review',
      notes: [REVIEW_NOTE],
    }
  }

  return {
    confidence: defaultConfidence,
    notes: [],
  }
}

function buildResult({
  zone,
  basis,
  matchedRule,
  confidence,
  distances,
  municipality,
  notes,
}) {
  return {
    zone,
    basis,
    matchedRule,
    confidence,
    distances,
    corridorFlags: {
      isCoastalCorridor: Boolean(municipality?.isCoastalCorridor),
      isMasnaaRoadCorridor: Boolean(municipality?.isMasnaaRoadCorridor),
    },
    notes,
  }
}

export function getGeographicZone(municipality) {
  if (
    !municipality ||
    !isValidCoordinate(municipality.lat) ||
    !isValidCoordinate(municipality.lng)
  ) {
    return buildResult({
      zone: null,
      basis: 'Invalid or missing municipality coordinates',
      matchedRule: 'invalid_coordinates',
      confidence: 'Low',
      distances: {
        beirutLighthouseKm: null,
        zahleCenterKm: null,
        saidaSeaCastleKm: null,
        sourOldLighthouseKm: null,
        tripoliCitadelKm: null,
      },
      municipality,
      notes: [],
    })
  }

  const distances = buildDistances(municipality)
  const { confidence, notes } = getConfidenceAndNotes(municipality)

  if (distances.beirutLighthouseKm !== null && distances.beirutLighthouseKm <= 12) {
    return buildResult({
      zone: 'A',
      basis: 'Within 12 km of Beirut Lighthouse',
      matchedRule: 'beirut_lighthouse_radius',
      confidence,
      distances,
      municipality,
      notes,
    })
  }

  if (distances.zahleCenterKm !== null && distances.zahleCenterKm <= 6) {
    return buildResult({
      zone: 'B',
      basis: 'Within 6 km of Zahle city center',
      matchedRule: 'zahle_radius',
      confidence,
      distances,
      municipality,
      notes,
    })
  }

  if (distances.saidaSeaCastleKm !== null && distances.saidaSeaCastleKm <= 8) {
    return buildResult({
      zone: 'B',
      basis: 'Within 8 km of Saida Sea Castle',
      matchedRule: 'saida_radius',
      confidence,
      distances,
      municipality,
      notes,
    })
  }

  if (distances.sourOldLighthouseKm !== null && distances.sourOldLighthouseKm <= 8) {
    return buildResult({
      zone: 'B',
      basis: 'Within 8 km of Sour old lighthouse',
      matchedRule: 'sour_radius',
      confidence,
      distances,
      municipality,
      notes,
    })
  }

  if (distances.tripoliCitadelKm !== null && distances.tripoliCitadelKm <= 8) {
    return buildResult({
      zone: 'B',
      basis: 'Within 8 km of Tripoli Citadel',
      matchedRule: 'tripoli_radius',
      confidence,
      distances,
      municipality,
      notes,
    })
  }

  if (municipality.isCoastalCorridor) {
    return buildResult({
      zone: 'B',
      basis: 'Within the indicative coastal corridor',
      matchedRule: 'coastal_corridor',
      confidence,
      distances,
      municipality,
      notes,
    })
  }

  if (municipality.isMasnaaRoadCorridor) {
    return buildResult({
      zone: 'B',
      basis: 'Within the indicative Beirut–Masnaa road corridor',
      matchedRule: 'masnaa_corridor',
      confidence,
      distances,
      municipality,
      notes,
    })
  }

  return buildResult({
    zone: 'C',
    basis:
      'Outside Zone A radius, Zone B city radiuses, and corridor approximations',
    matchedRule: 'default_zone_c',
    confidence,
    distances,
    municipality,
    notes,
  })
}
