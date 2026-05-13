export const INITIAL_FORM_DATA = {
  sector: '',
  projectCategory: null,
  governorate: '',
  caza: '',
  municipalityId: '',
  municipalityName: '',
  municipality: null,
  geographicZoneResult: null,
  finalIpzZoneResult: null,
  finalIpzZone: '',
  zone: '',
  investmentValue: '',
  jobsCreated: '',
}

export function resetCazaOnGovernorateChange(previousFormData, newGovernorate) {
  return {
    ...previousFormData,
    governorate: newGovernorate,
    caza: '',
    municipalityId: '',
    municipalityName: '',
    municipality: null,
    geographicZoneResult: null,
    finalIpzZoneResult: null,
    finalIpzZone: '',
    zone: '',
  }
}

export function resetMunicipalityOnCazaChange(previousFormData, newCaza) {
  return {
    ...previousFormData,
    caza: newCaza,
    municipalityId: '',
    municipalityName: '',
    municipality: null,
    geographicZoneResult: null,
    finalIpzZoneResult: null,
    finalIpzZone: '',
    zone: '',
  }
}
