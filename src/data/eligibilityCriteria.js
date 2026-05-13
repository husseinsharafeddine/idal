const HOTEL_PDC_REASON =
  'PDC job eligibility for hotels and furnished apartments depends on room/suite count and hotel classification.'

const ECO_HOTEL_PDC_REASON =
  'PDC job eligibility for eco-hotels depends on the number of rooms.'

function zoneThresholds(zoneA, zoneB, zoneC) {
  return {
    A: zoneA,
    B: zoneB,
    C: zoneC,
  }
}

function threshold({
  investment = null,
  jobs = null,
  requiresDetailedAssessment = false,
  detailedAssessmentReason = null,
}) {
  return {
    investment,
    jobs,
    requiresDetailedAssessment,
    detailedAssessmentReason,
  }
}

export const ELIGIBILITY_CRITERIA = [
  {
    id: 'agriculture_farms',
    sector: 'Agriculture',
    projectCategory: 'Plant agriculture and farms for animals, birds, and fish',
    label: 'Plant agriculture and farms for animals, birds, and fish',
    ipz: zoneThresholds(
      threshold({ investment: 400000 }),
      threshold({ investment: 250000 }),
      threshold({ investment: 100000 }),
    ),
    pdc: threshold({ investment: 400000, jobs: 6 }),
  },
  {
    id: 'agriculture_storage',
    sector: 'Agriculture',
    projectCategory: 'Packing, storage, and cold storage centers',
    label: 'Packing, storage, and cold storage centers',
    ipz: zoneThresholds(
      threshold({ jobs: 20 }),
      threshold({ jobs: 10 }),
      threshold({ jobs: 7 }),
    ),
    pdc: threshold({ investment: 500000, jobs: 10 }),
  },
  {
    id: 'industry_light',
    sector: 'Industry',
    projectCategory: 'Light industry',
    label: 'Light industry',
    ipz: zoneThresholds(
      threshold({ investment: 500000 }),
      threshold({ investment: 500000 }),
      threshold({ investment: 500000 }),
    ),
    pdc: threshold({ investment: 3000000, jobs: 40 }),
  },
  {
    id: 'industry_heavy',
    sector: 'Industry',
    projectCategory: 'Heavy industry',
    label: 'Heavy industry',
    ipz: zoneThresholds(
      threshold({ investment: 1000000 }),
      threshold({ investment: 1000000 }),
      threshold({ investment: 1000000 }),
    ),
    pdc: threshold({ investment: 6000000, jobs: 60 }),
  },
  {
    id: 'industry_strategic',
    sector: 'Industry',
    projectCategory: 'Strategic industry for self-sufficiency',
    label: 'Strategic industry for self-sufficiency',
    ipz: zoneThresholds(
      threshold({ investment: 250000 }),
      threshold({ investment: 250000 }),
      threshold({ investment: 250000 }),
    ),
    pdc: threshold({ investment: 1000000, jobs: 5 }),
  },
  {
    id: 'agro_industry_light',
    sector: 'Agro-Industry',
    projectCategory: 'Light agro-industry',
    label: 'Light agro-industry',
    ipz: zoneThresholds(
      threshold({ investment: 500000 }),
      threshold({ investment: 500000 }),
      threshold({ investment: 500000 }),
    ),
    pdc: threshold({ investment: 3000000, jobs: 40 }),
  },
  {
    id: 'agro_industry_heavy',
    sector: 'Agro-Industry',
    projectCategory: 'Heavy agro-industry',
    label: 'Heavy agro-industry',
    ipz: zoneThresholds(
      threshold({ investment: 1000000 }),
      threshold({ investment: 1000000 }),
      threshold({ investment: 1000000 }),
    ),
    pdc: threshold({ investment: 6000000, jobs: 60 }),
  },
  {
    id: 'agro_industry_strategic',
    sector: 'Agro-Industry',
    projectCategory: 'Strategic agro-industry for self-sufficiency',
    label: 'Strategic agro-industry for self-sufficiency',
    ipz: zoneThresholds(
      threshold({ investment: 250000 }),
      threshold({ investment: 250000 }),
      threshold({ investment: 250000 }),
    ),
    pdc: threshold({ investment: 1000000, jobs: 5 }),
  },
  {
    id: 'tourism_exhibitions_medical_other',
    sector: 'Tourism',
    projectCategory:
      'Exhibitions, conferences, medical tourism, and other tourism projects',
    label:
      'Exhibitions, conferences, medical tourism, and other tourism projects',
    ipz: zoneThresholds(
      threshold({ investment: 4000000, jobs: 10 }),
      threshold({ investment: 2500000, jobs: 5 }),
      threshold({ investment: 1500000, jobs: 5 }),
    ),
    pdc: threshold({ investment: 4000000, jobs: 10 }),
  },
  {
    id: 'tourism_hotels_furnished',
    sector: 'Tourism',
    projectCategory: 'Hotels and furnished apartments',
    label: 'Hotels and furnished apartments',
    ipz: zoneThresholds(
      threshold({ investment: 2000000, jobs: 10 }),
      threshold({ investment: 1000000, jobs: 5 }),
      threshold({ investment: 400000, jobs: 5 }),
    ),
    pdc: threshold({
      investment: 3000000,
      requiresDetailedAssessment: true,
      detailedAssessmentReason: HOTEL_PDC_REASON,
    }),
  },
  {
    id: 'tourism_eco_hotels',
    sector: 'Tourism',
    projectCategory: 'Eco-hotels',
    label: 'Eco-hotels',
    ipz: zoneThresholds(
      threshold({ investment: 1500000, jobs: 10 }),
      threshold({ investment: 700000, jobs: 3 }),
      threshold({ investment: 300000, jobs: 3 }),
    ),
    pdc: threshold({
      investment: 1000000,
      requiresDetailedAssessment: true,
      detailedAssessmentReason: ECO_HOTEL_PDC_REASON,
    }),
  },
  {
    id: 'technology_devices_medical_clean',
    sector: 'Technology',
    projectCategory:
      'Electronic, telecom, IT device manufacturing, medical technology, or clean technology',
    label:
      'Electronic, telecom, IT device manufacturing, medical technology, or clean technology',
    ipz: zoneThresholds(
      threshold({ jobs: 10 }),
      threshold({ jobs: 10 }),
      threshold({ jobs: 10 }),
    ),
    pdc: threshold({ investment: 300000, jobs: 10 }),
  },
  {
    id: 'technology_rd_centers',
    sector: 'Technology',
    projectCategory: 'Research and development centers',
    label: 'Research and development centers',
    ipz: zoneThresholds(
      threshold({ jobs: 5 }),
      threshold({ jobs: 5 }),
      threshold({ jobs: 5 }),
    ),
    pdc: threshold({ investment: 200000, jobs: 10 }),
  },
  {
    id: 'information_technology_general',
    sector: 'Information Technology',
    projectCategory: null,
    label: 'Information Technology',
    ipz: zoneThresholds(
      threshold({ jobs: 5 }),
      threshold({ jobs: 5 }),
      threshold({ jobs: 5 }),
    ),
    pdc: threshold({ investment: 200000, jobs: 10 }),
  },
  {
    id: 'telecommunication_general',
    sector: 'Telecommunication',
    projectCategory: null,
    label: 'Telecommunication',
    ipz: zoneThresholds(
      threshold({ jobs: 20 }),
      threshold({ jobs: 20 }),
      threshold({ jobs: 20 }),
    ),
    pdc: threshold({ investment: 400000, jobs: 50 }),
  },
  {
    id: 'media_production_publishing',
    sector: 'Media',
    projectCategory: 'Production, post-production, recording, and publishing',
    label: 'Production, post-production, recording, and publishing',
    ipz: zoneThresholds(
      threshold({ jobs: 5 }),
      threshold({ jobs: 5 }),
      threshold({ jobs: 5 }),
    ),
    pdc: threshold({ investment: 200000, jobs: 5 }),
  },
  {
    id: 'media_tv_broadcasting',
    sector: 'Media',
    projectCategory: 'Terrestrial and satellite TV broadcasting',
    label: 'Terrestrial and satellite TV broadcasting',
    ipz: zoneThresholds(
      threshold({ investment: 4000000 }),
      threshold({ investment: 3000000 }),
      threshold({ investment: 2000000 }),
    ),
    pdc: threshold({ investment: 3000000, jobs: 25 }),
  },
]

export const GENERAL_CRITERIA_BY_SECTOR = {
  'Information Technology': 'information_technology_general',
  Telecommunication: 'telecommunication_general',
}
