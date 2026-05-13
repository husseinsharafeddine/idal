export const ZONE_A_CAZAS = ['Beirut']

export const ZONE_B_CAZAS = [
  'Jbeil',
  'Metn',
  'Tripoli',
  'Batroun',
  'Akkar',
  'Zahle',
  'Saida',
  'Tyre',
]

export function getIndicativeZone(governorate, caza) {
  if (!governorate || !caza) {
    return ''
  }

  if (governorate === 'Beirut' && caza === 'Beirut') {
    return 'Zone A'
  }

  if (ZONE_B_CAZAS.includes(caza)) {
    return 'Zone B'
  }

  return 'Zone C'
}
