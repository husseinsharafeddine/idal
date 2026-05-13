const OVERRIDE_SECTORS = new Set([
  'information technology',
  'technology',
  'telecommunication',
  'media',
])

const SECTOR_OVERRIDE_BASIS =
  'Projects in Information Technology, Technology, Telecommunication, and Media are treated as Zone C for IPZ purposes regardless of geographic location.'

function normalizeSector(sector) {
  return String(sector ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
}

function getGeographicZoneValue(geographicZoneResult) {
  const zone = geographicZoneResult?.zone

  if (['A', 'B', 'C'].includes(zone)) {
    return zone
  }

  return null
}

export function getSectorZoneOverride({ sector, geographicZoneResult }) {
  const geographicZone = getGeographicZoneValue(geographicZoneResult)

  if (!geographicZone) {
    return {
      finalZone: null,
      geographicZone: null,
      hasOverride: false,
      overrideType: null,
      matchedRule: 'invalid_geographic_zone',
      basis:
        'Unable to determine final IPZ zone because the geographic zone result is missing or invalid.',
      appliedOverrides: [],
      confidence: 'Low',
      geographicBasis: null,
      notes: ['Check the geographic zone calculation.'],
    }
  }

  if (OVERRIDE_SECTORS.has(normalizeSector(sector))) {
    return {
      finalZone: 'C',
      geographicZone,
      hasOverride: true,
      overrideType: 'sector_override',
      matchedRule: 'ict_media_sector_zone_c_override',
      basis: SECTOR_OVERRIDE_BASIS,
      appliedOverrides: ['sector_override'],
      confidence: geographicZoneResult.confidence || 'High',
      geographicBasis: geographicZoneResult.basis,
      notes: [
        `The geographic zone was Zone ${geographicZone}, but the selected sector applies the Zone C sector override.`,
      ],
    }
  }

  return {
    finalZone: geographicZone,
    geographicZone,
    hasOverride: false,
    overrideType: null,
    matchedRule: 'no_sector_override',
    basis: 'No sector override applies. Final IPZ zone follows the geographic zone.',
    appliedOverrides: [],
    confidence: geographicZoneResult.confidence || 'High',
    geographicBasis: geographicZoneResult.basis,
    notes: [],
  }
}
