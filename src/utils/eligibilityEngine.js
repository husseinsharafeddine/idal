import {
  ELIGIBILITY_CRITERIA,
  GENERAL_CRITERIA_BY_SECTOR,
} from '../data/eligibilityCriteria.js'

const CRITERIA_BY_ID = new Map(
  ELIGIBILITY_CRITERIA.map((criteria) => [criteria.id, criteria]),
)

function normalizeText(value) {
  return String(value ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
}

function parseNumericValue(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0
  }

  const numericValue = Number(String(value ?? '').replace(/[^0-9.-]/g, ''))

  return Number.isFinite(numericValue) ? numericValue : 0
}

function getInputInvestment(input) {
  return parseNumericValue(input?.investmentValue ?? input?.investment)
}

function getInputJobs(input) {
  return parseNumericValue(input?.jobsCreated ?? input?.jobs)
}

function getInputZone(input) {
  return (
    input?.finalIpzZone ??
    input?.zone ??
    input?.geographicZoneResult?.zone ??
    input?.ipzZone ??
    null
  )
}

function getNoCriteriaResult(scheme, input, extraValues = {}) {
  const userInvestment = getInputInvestment(input)
  const userJobs = getInputJobs(input)

  return {
    scheme,
    eligible: false,
    status: 'not_eligible',
    sector: input?.sector ?? null,
    projectCategory: input?.projectCategory ?? null,
    requiredInvestment: null,
    userInvestment,
    investmentMet: false,
    requiredJobs: null,
    userJobs,
    jobsMet: false,
    requiresDetailedAssessment: false,
    detailedAssessmentReason: null,
    reason: 'NO_CRITERIA_RULE_FOUND',
    criteriaId: null,
    ...extraValues,
  }
}

export function normalizeZone(zone) {
  const zoneMatch = String(zone ?? '')
    .trim()
    .toUpperCase()
    .match(/\b([ABC])\b/)

  return zoneMatch?.[1] ?? null
}

export function resolveCriteriaKey(input) {
  const sector = input?.sector
  const projectCategory = input?.projectCategory
  const generalCriteriaId = GENERAL_CRITERIA_BY_SECTOR[sector]

  if (generalCriteriaId) {
    return generalCriteriaId
  }

  if (projectCategory && CRITERIA_BY_ID.has(projectCategory)) {
    return projectCategory
  }

  const normalizedCategory = normalizeText(projectCategory)

  if (!normalizedCategory) {
    return null
  }

  return (
    ELIGIBILITY_CRITERIA.find(
      (criteria) =>
        criteria.sector === sector &&
        normalizeText(criteria.projectCategory) === normalizedCategory,
    )?.id ?? null
  )
}

export function evaluateThresholds(input, threshold) {
  const userInvestment = getInputInvestment(input)
  const userJobs = getInputJobs(input)
  const requiredInvestment = threshold?.investment ?? null
  const requiredJobs = threshold?.jobs ?? null
  const requiresDetailedAssessment =
    threshold?.requiresDetailedAssessment ?? false
  const detailedAssessmentReason = threshold?.detailedAssessmentReason ?? null
  const investmentMet =
    requiredInvestment === null || userInvestment >= requiredInvestment
  const jobsMet =
    requiredJobs === null ? !requiresDetailedAssessment : userJobs >= requiredJobs
  const eligible =
    requiresDetailedAssessment && requiredJobs === null
      ? investmentMet
      : investmentMet && jobsMet
  const status = requiresDetailedAssessment
    ? investmentMet
      ? 'partial'
      : 'not_eligible'
    : eligible
      ? 'eligible'
      : 'not_eligible'

  return {
    eligible,
    status,
    requiredInvestment,
    userInvestment,
    investmentMet,
    requiredJobs,
    userJobs,
    jobsMet,
    requiresDetailedAssessment,
    detailedAssessmentReason,
  }
}

export function evaluateIPZ(input) {
  const criteriaKey = resolveCriteriaKey(input)
  const criteria = criteriaKey ? CRITERIA_BY_ID.get(criteriaKey) : null
  const zone = normalizeZone(getInputZone(input))

  if (!criteria) {
    return getNoCriteriaResult('IPZ', input, { zone })
  }

  if (!zone) {
    return {
      ...getNoCriteriaResult('IPZ', input, {
        sector: criteria.sector,
        projectCategory: criteria.projectCategory,
        zone,
      }),
      reason: 'NO_ZONE_FOUND',
      criteriaId: criteria.id,
    }
  }

  const threshold = criteria.ipz?.[zone] ?? null

  if (!threshold) {
    return {
      ...getNoCriteriaResult('IPZ', input, {
        sector: criteria.sector,
        projectCategory: criteria.projectCategory,
        zone,
      }),
      reason: 'NO_IPZ_THRESHOLD_FOUND',
      criteriaId: criteria.id,
    }
  }

  return {
    scheme: 'IPZ',
    ...evaluateThresholds(input, threshold),
    sector: criteria.sector,
    projectCategory: criteria.projectCategory,
    zone,
    requiresDetailedAssessment: threshold.requiresDetailedAssessment,
    detailedAssessmentReason: threshold.detailedAssessmentReason,
    reason: null,
    criteriaId: criteria.id,
  }
}

export function evaluatePDC(input) {
  const criteriaKey = resolveCriteriaKey(input)
  const criteria = criteriaKey ? CRITERIA_BY_ID.get(criteriaKey) : null

  if (!criteria) {
    return getNoCriteriaResult('PDC', input)
  }

  if (!criteria.pdc) {
    return {
      ...getNoCriteriaResult('PDC', input, {
        sector: criteria.sector,
        projectCategory: criteria.projectCategory,
      }),
      reason: 'NO_PDC_THRESHOLD_FOUND',
      criteriaId: criteria.id,
    }
  }

  return {
    scheme: 'PDC',
    ...evaluateThresholds(input, criteria.pdc),
    sector: criteria.sector,
    projectCategory: criteria.projectCategory,
    requiresDetailedAssessment: criteria.pdc.requiresDetailedAssessment,
    detailedAssessmentReason: criteria.pdc.detailedAssessmentReason,
    reason: null,
    criteriaId: criteria.id,
  }
}

export function classifyEligibility(ipzResult, pdcResult) {
  const ipzEligible =
    ipzResult?.eligible || ipzResult?.status === 'partial'
  const pdcEligible =
    pdcResult?.eligible || pdcResult?.status === 'partial'

  if (ipzEligible && pdcEligible) {
    return 'BOTH'
  }

  if (ipzEligible) {
    return 'IPZ_ONLY'
  }

  if (pdcEligible) {
    return 'PDC_ONLY'
  }

  return 'NEITHER'
}

export function evaluateEligibility(input) {
  const ipz = evaluateIPZ(input)
  const pdc = evaluatePDC(input)

  return {
    classification: classifyEligibility(ipz, pdc),
    ipz,
    pdc,
    input,
  }
}

export function formatCurrency(value) {
  if (value === null || value === undefined) {
    return 'Not applicable'
  }

  return `USD ${Number(value).toLocaleString('en-US')}`
}
