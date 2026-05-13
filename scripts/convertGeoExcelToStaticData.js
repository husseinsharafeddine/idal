import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import xlsx from 'xlsx'

const WORKBOOK_NAME = 'Clean_GeoData_Bundle8_CorridorFlags.xlsx'
const IGNORED_MAIN_SHEETS = new Set([
  'Reference_Points',
  'Corridor_Reference',
  'Corridor_Audit',
  'Label_Mapping',
])
const OFFICIAL_RADIUS_POINT_IDS = new Set([
  'beirut_lighthouse',
  'zahle_center',
  'saida_sea_castle',
  'sour_old_lighthouse',
  'tripoli_citadel',
])
const HEADER_COMMENT =
  'Auto-generated from Clean_GeoData_Bundle8_CorridorFlags.xlsx. Do not edit manually. Re-run npm run convert:geo after updating the Excel workbook.'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const projectRoot = path.resolve(__dirname, '..')
const workbookPath = path.join(projectRoot, 'data', WORKBOOK_NAME)
const outputDir = path.join(projectRoot, 'src', 'data')

function cleanString(value) {
  if (value === null || value === undefined) {
    return ''
  }

  return String(value).trim()
}

function toNumber(value) {
  if (value === null || value === undefined || cleanString(value) === '') {
    return null
  }

  const numericValue = Number(value)
  return Number.isFinite(numericValue) ? numericValue : null
}

function roundNumber(value, decimals) {
  const numericValue = toNumber(value)

  if (numericValue === null) {
    return null
  }

  return Number(numericValue.toFixed(decimals))
}

function toBoolean(value) {
  const normalizedValue = cleanString(value).toLowerCase()

  if (['true', '1', 'yes'].includes(normalizedValue)) {
    return true
  }

  return false
}

function sheetToRows(workbook, sheetName) {
  if (!workbook.Sheets[sheetName]) {
    return []
  }

  return xlsx.utils.sheet_to_json(workbook.Sheets[sheetName], {
    defval: '',
    raw: true,
  })
}

function findMunicipalitySheetName(workbook) {
  return workbook.SheetNames.find((sheetName) => !IGNORED_MAIN_SHEETS.has(sheetName))
}

function createModuleSource(exportName, value) {
  return `// ${HEADER_COMMENT}\n\nexport const ${exportName} = ${JSON.stringify(
    value,
    null,
    2,
  )}\n`
}

function createReferencePointsModuleSource(zoneReferencePoints, allReferencePoints) {
  return `// ${HEADER_COMMENT}\n\nexport const zoneReferencePoints = ${JSON.stringify(
    zoneReferencePoints,
    null,
    2,
  )}\n\nexport const allReferencePoints = ${JSON.stringify(
    allReferencePoints,
    null,
    2,
  )}\n`
}

function normalizeLocation(row) {
  const id = cleanString(row.Mun_ID)
  const lat = roundNumber(row.Latitude, 6)
  const lng = roundNumber(row.Longitude, 6)

  if (!id || lat === null || lng === null) {
    return null
  }

  const governorateEn = cleanString(row.Gov_eng)
  const governorateAr = cleanString(row.Gov_ar)
  const cazaEn = cleanString(row.Caza_eng)
  const cazaAr = cleanString(row.Caza_ar)

  return {
    id,
    nameEn: cleanString(row.Mun_En),
    nameAr: cleanString(row.Mun_ar),
    governorateEn,
    governorateAr,
    cazaEn,
    cazaAr,
    governorateDisplayEn: cleanString(row.Gov_display_en) || governorateEn,
    governorateDisplayAr: cleanString(row.Gov_display_ar) || governorateAr,
    cazaDisplayEn: cleanString(row.Caza_display_en) || cazaEn,
    cazaDisplayAr: cleanString(row.Caza_display_ar) || cazaAr,
    lat,
    lng,
    isCoastalCorridor: toBoolean(row.isCoastalCorridor),
    isMasnaaRoadCorridor: toBoolean(row.isMasnaaRoadCorridor),
    zoneConfidence: cleanString(row.zoneConfidence),
    zoneNotes: cleanString(row.zoneNotes),
    distanceToCoastalCorridorKm: roundNumber(
      row.distanceToCoastalCorridorKm,
      3,
    ),
    distanceToMasnaaCorridorKm: roundNumber(row.distanceToMasnaaCorridorKm, 3),
  }
}

function normalizeReferencePoint(row) {
  const lat = roundNumber(row.latitude, 6)
  const lng = roundNumber(row.longitude, 6)

  if (lat === null || lng === null) {
    return null
  }

  return {
    id: cleanString(row.ref_id),
    nameEn: cleanString(row.reference_name_en),
    nameAr: cleanString(row.reference_name_ar),
    usedFor: cleanString(row.used_for),
    lat,
    lng,
    radiusKm: roundNumber(row.radius_km, 3),
    sourceNote: cleanString(row.source_note),
    confidence: cleanString(row.confidence),
  }
}

function normalizeCorridorWaypoint(row) {
  const lat = roundNumber(row.latitude, 6)
  const lng = roundNumber(row.longitude, 6)

  if (lat === null || lng === null) {
    return null
  }

  return {
    corridorId: cleanString(row.corridor_id),
    corridorName: cleanString(row.corridor_name),
    branch: cleanString(row.branch),
    pointOrder: roundNumber(row.point_order, 0),
    waypointNameEn: cleanString(row.waypoint_name_en),
    waypointNameAr: cleanString(row.waypoint_name_ar),
    lat,
    lng,
    coordinateType: cleanString(row.coordinate_type),
    sourceId: cleanString(row.source_id),
    sourceNote: cleanString(row.source_note),
    confidence: cleanString(row.confidence),
  }
}

function main() {
  if (!fs.existsSync(workbookPath)) {
    console.error(
      `Missing Excel workbook: ${workbookPath}\nPlace the latest cleaned workbook at data/${WORKBOOK_NAME} and rerun npm run convert:geo.`,
    )
    process.exitCode = 1
    return
  }

  const workbook = xlsx.readFile(workbookPath)
  const municipalitySheetName = findMunicipalitySheetName(workbook)

  if (!municipalitySheetName) {
    console.error(
      'Could not detect the main municipality sheet. Expected at least one sheet other than Reference_Points, Corridor_Reference, Corridor_Audit, and Label_Mapping.',
    )
    process.exitCode = 1
    return
  }

  const skippedLocations = []
  const locations = sheetToRows(workbook, municipalitySheetName).flatMap(
    (row, index) => {
      const location = normalizeLocation(row)

      if (!location) {
        skippedLocations.push({
          rowNumber: index + 2,
          id: cleanString(row.Mun_ID),
          latitude: cleanString(row.Latitude),
          longitude: cleanString(row.Longitude),
        })
        return []
      }

      return [location]
    },
  )

  const skippedReferencePoints = []
  const allReferencePoints = sheetToRows(workbook, 'Reference_Points').flatMap(
    (row, index) => {
      const referencePoint = normalizeReferencePoint(row)

      if (!referencePoint || !referencePoint.id) {
        skippedReferencePoints.push(index + 2)
        return []
      }

      return [referencePoint]
    },
  )

  const zoneReferencePoints = Object.fromEntries(
    allReferencePoints
      .filter((referencePoint) =>
        OFFICIAL_RADIUS_POINT_IDS.has(referencePoint.id),
      )
      .map((referencePoint) => [referencePoint.id, referencePoint]),
  )

  const skippedCorridorWaypoints = []
  const corridorReference = sheetToRows(workbook, 'Corridor_Reference')
    .flatMap((row, index) => {
      const waypoint = normalizeCorridorWaypoint(row)

      if (!waypoint || !waypoint.corridorId) {
        skippedCorridorWaypoints.push(index + 2)
        return []
      }

      return [waypoint]
    })
    .sort(
      (firstWaypoint, secondWaypoint) =>
        firstWaypoint.corridorId.localeCompare(secondWaypoint.corridorId) ||
        firstWaypoint.pointOrder - secondWaypoint.pointOrder,
    )

  fs.mkdirSync(outputDir, { recursive: true })
  fs.writeFileSync(
    path.join(outputDir, 'locations.js'),
    createModuleSource('locations', locations),
  )
  fs.writeFileSync(
    path.join(outputDir, 'zoneReferencePoints.js'),
    createReferencePointsModuleSource(zoneReferencePoints, allReferencePoints),
  )
  fs.writeFileSync(
    path.join(outputDir, 'corridorReference.js'),
    createModuleSource('corridorReference', corridorReference),
  )

  console.log(`Municipality sheet: ${municipalitySheetName}`)
  console.log(`Locations exported: ${locations.length}`)
  console.log(`Reference points exported: ${allReferencePoints.length}`)
  console.log(`Corridor waypoints exported: ${corridorReference.length}`)
  console.log(
    `Municipality rows skipped for missing ID or invalid coordinates: ${skippedLocations.length}`,
  )
  console.log(
    `Reference point rows skipped for missing ID or invalid coordinates: ${skippedReferencePoints.length}`,
  )
  console.log(
    `Corridor waypoint rows skipped for missing corridor ID or invalid coordinates: ${skippedCorridorWaypoints.length}`,
  )

  if (skippedLocations.length > 0) {
    console.log('Skipped municipality rows:')
    console.table(skippedLocations)
  }
}

main()
