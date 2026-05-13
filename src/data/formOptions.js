export const SECTOR_OPTIONS = [
  'Agriculture',
  'Industry',
  'Agro-Industry',
  'Tourism',
  'Technology',
  'Information Technology',
  'Telecommunication',
  'Media',
]

export const SECTOR_CATEGORIES = {
  Agriculture: [
    {
      id: 'agriculture_farms',
      label: 'Plant agriculture and farms for animals, birds, and fish',
    },
    {
      id: 'agriculture_storage',
      label: 'Packing, storage, and cold storage centers',
    },
  ],
  Industry: [
    { id: 'industry_light', label: 'Light industry' },
    { id: 'industry_heavy', label: 'Heavy industry' },
    {
      id: 'industry_strategic',
      label: 'Strategic industry for self-sufficiency',
    },
  ],
  'Agro-Industry': [
    { id: 'agro_industry_light', label: 'Light agro-industry' },
    { id: 'agro_industry_heavy', label: 'Heavy agro-industry' },
    {
      id: 'agro_industry_strategic',
      label: 'Strategic agro-industry for self-sufficiency',
    },
  ],
  Tourism: [
    {
      id: 'tourism_exhibitions_medical_other',
      label:
        'Exhibitions, conferences, medical tourism, and other tourism projects',
    },
    {
      id: 'tourism_hotels_furnished',
      label: 'Hotels and furnished apartments',
    },
    { id: 'tourism_eco_hotels', label: 'Eco-hotels' },
  ],
  Technology: [
    {
      id: 'technology_devices_medical_clean',
      label:
        'Electronic, telecom, IT device manufacturing, medical technology, or clean technology',
    },
    { id: 'technology_rd_centers', label: 'Research and development centers' },
  ],
  Media: [
    {
      id: 'media_production_publishing',
      label: 'Production, post-production, recording, and publishing',
    },
    {
      id: 'media_tv_broadcasting',
      label: 'Terrestrial and satellite TV broadcasting',
    },
  ],
}

export function getSectorCategoryOptions(sector) {
  return SECTOR_CATEGORIES[sector] ?? []
}

export function sectorRequiresProjectCategory(sector) {
  return getSectorCategoryOptions(sector).length > 0
}

export const LOCATION_OPTIONS = {
  Beirut: ['Beirut'],
  'Mount Lebanon': ['Baabda', 'Aley', 'Chouf', 'Metn', 'Keserwan', 'Jbeil'],
  'North Lebanon': [
    'Tripoli',
    'Koura',
    'Zgharta',
    'Bcharre',
    'Batroun',
    'Minieh-Danniyeh',
  ],
  Akkar: ['Akkar'],
  'Baalbek-Hermel': ['Baalbek', 'Hermel'],
  Bekaa: ['Zahle', 'West Bekaa', 'Rachaya'],
  'South Lebanon': ['Saida', 'Jezzine', 'Tyre'],
  Nabatieh: ['Nabatieh', 'Bint Jbeil', 'Marjayoun', 'Hasbaya'],
}

export const GOVERNORATE_OPTIONS = Object.keys(LOCATION_OPTIONS)

export function getCazaOptions(governorate) {
  return LOCATION_OPTIONS[governorate] ?? []
}
