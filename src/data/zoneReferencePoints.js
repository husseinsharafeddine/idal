// Auto-generated from Clean_GeoData_Bundle8_CorridorFlags.xlsx. Do not edit manually. Re-run npm run convert:geo after updating the Excel workbook.

export const zoneReferencePoints = {
  "beirut_lighthouse": {
    "id": "beirut_lighthouse",
    "nameEn": "Beirut Lighthouse / Manar Beirut",
    "nameAr": "منار بيروت",
    "usedFor": "Zone A radius from Beirut Lighthouse",
    "lat": 33.900083,
    "lng": 35.469861,
    "radiusKm": 12,
    "sourceNote": "User-provided coordinate from screenshot; DMS 33°54′00.3″N, 35°28′11.5″E converted to decimal",
    "confidence": "High"
  },
  "zahle_center": {
    "id": "zahle_center",
    "nameEn": "Zahle City Center",
    "nameAr": "مركز مدينة زحلة",
    "usedFor": "Zone B city radius from Zahle center",
    "lat": 33.8442,
    "lng": 35.916808,
    "radiusKm": 6,
    "sourceNote": "Existing municipality coordinate from cleaned dataset: Zahle Maalaqa / زحلة معلقة (Mun_ID M314)",
    "confidence": "Medium"
  },
  "saida_sea_castle": {
    "id": "saida_sea_castle",
    "nameEn": "Saida Sea Castle",
    "nameAr": "قلعة صيدا البحرية",
    "usedFor": "Zone B city radius from Saida Sea Castle",
    "lat": 33.567,
    "lng": 35.3711,
    "radiusKm": 8,
    "sourceNote": "User-provided coordinate from screenshot",
    "confidence": "High"
  },
  "sour_old_lighthouse": {
    "id": "sour_old_lighthouse",
    "nameEn": "Sour Old Lighthouse / Al Fanar",
    "nameAr": "المنارة البحرية القديمة - صور",
    "usedFor": "Zone B city radius from Sour old lighthouse",
    "lat": 33.276188,
    "lng": 35.193244,
    "radiusKm": 8,
    "sourceNote": "User-provided coordinate from screenshot; rounded from 33.2761883, 35.1932437",
    "confidence": "Medium"
  },
  "tripoli_citadel": {
    "id": "tripoli_citadel",
    "nameEn": "Tripoli Citadel / Raymond de Saint-Gilles Citadel",
    "nameAr": "قلعة طرابلس",
    "usedFor": "Zone B city radius from Tripoli Citadel",
    "lat": 34.4334,
    "lng": 35.8445,
    "radiusKm": 8,
    "sourceNote": "User-provided coordinate from screenshot",
    "confidence": "High"
  }
}

export const allReferencePoints = [
  {
    "id": "beirut_lighthouse",
    "nameEn": "Beirut Lighthouse / Manar Beirut",
    "nameAr": "منار بيروت",
    "usedFor": "Zone A radius from Beirut Lighthouse",
    "lat": 33.900083,
    "lng": 35.469861,
    "radiusKm": 12,
    "sourceNote": "User-provided coordinate from screenshot; DMS 33°54′00.3″N, 35°28′11.5″E converted to decimal",
    "confidence": "High"
  },
  {
    "id": "zahle_center",
    "nameEn": "Zahle City Center",
    "nameAr": "مركز مدينة زحلة",
    "usedFor": "Zone B city radius from Zahle center",
    "lat": 33.8442,
    "lng": 35.916808,
    "radiusKm": 6,
    "sourceNote": "Existing municipality coordinate from cleaned dataset: Zahle Maalaqa / زحلة معلقة (Mun_ID M314)",
    "confidence": "Medium"
  },
  {
    "id": "saida_sea_castle",
    "nameEn": "Saida Sea Castle",
    "nameAr": "قلعة صيدا البحرية",
    "usedFor": "Zone B city radius from Saida Sea Castle",
    "lat": 33.567,
    "lng": 35.3711,
    "radiusKm": 8,
    "sourceNote": "User-provided coordinate from screenshot",
    "confidence": "High"
  },
  {
    "id": "sour_old_lighthouse",
    "nameEn": "Sour Old Lighthouse / Al Fanar",
    "nameAr": "المنارة البحرية القديمة - صور",
    "usedFor": "Zone B city radius from Sour old lighthouse",
    "lat": 33.276188,
    "lng": 35.193244,
    "radiusKm": 8,
    "sourceNote": "User-provided coordinate from screenshot; rounded from 33.2761883, 35.1932437",
    "confidence": "Medium"
  },
  {
    "id": "tripoli_citadel",
    "nameEn": "Tripoli Citadel / Raymond de Saint-Gilles Citadel",
    "nameAr": "قلعة طرابلس",
    "usedFor": "Zone B city radius from Tripoli Citadel",
    "lat": 34.4334,
    "lng": 35.8445,
    "radiusKm": 8,
    "sourceNote": "User-provided coordinate from screenshot",
    "confidence": "High"
  },
  {
    "id": "zone_a_north_coastal_boundary",
    "nameEn": "Zone A Northern Coastal Boundary Point",
    "nameAr": "النقطة الشمالية الساحلية لحدود المنطقة أ",
    "usedFor": "Operational start point for coastal north corridor; derived from 12 km Zone A boundary",
    "lat": 33.959285,
    "lng": 35.578609,
    "radiusKm": null,
    "sourceNote": "Calculated from Beirut Lighthouse coordinate by projecting 12 km along approximate north-coastal road-axis bearing (~56.7°); operational approximation for prototype corridor start",
    "confidence": "Medium"
  },
  {
    "id": "zone_a_south_coastal_boundary",
    "nameEn": "Zone A Southern Coastal Boundary Point",
    "nameAr": "النقطة الجنوبية الساحلية لحدود المنطقة أ",
    "usedFor": "Operational start point for coastal south corridor; derived from 12 km Zone A boundary",
    "lat": 33.792575,
    "lng": 35.481179,
    "radiusKm": null,
    "sourceNote": "Calculated from Beirut Lighthouse coordinate by projecting 12 km along approximate south-coastal road-axis bearing (~175.0°); operational approximation for prototype corridor start",
    "confidence": "Medium"
  },
  {
    "id": "zone_a_east_masnaa_boundary",
    "nameEn": "Zone A Eastern Masnaa-Road Boundary Point",
    "nameAr": "النقطة الشرقية لحدود المنطقة أ على طريق المصنع",
    "usedFor": "Operational start point for Beirut-Masnaa corridor; derived from 12 km Zone A boundary",
    "lat": 33.833599,
    "lng": 35.572239,
    "radiusKm": null,
    "sourceNote": "Calculated from Beirut Lighthouse coordinate by projecting 12 km along approximate Beirut-Masnaa road-axis bearing (~128.0°); operational approximation for prototype corridor start",
    "confidence": "Medium"
  },
  {
    "id": "coastal_north_endpoint",
    "nameEn": "Coastal North Endpoint - El Minie / En Nabi Youchaa",
    "nameAr": "نقطة نهاية الممر الساحلي شمالاً - المنية / النبي يوشع",
    "usedFor": "Operational endpoint for coastal north corridor",
    "lat": 34.480211,
    "lng": 35.92933,
    "radiusKm": null,
    "sourceNote": "Existing municipality coordinate from cleaned dataset: El Minie - En Nabi Youchaa / المنية - النبي يوشع (Mun_ID M916)",
    "confidence": "Medium"
  },
  {
    "id": "masnaa_east_endpoint",
    "nameEn": "Beirut-Masnaa East Endpoint - Majdel Anjar",
    "nameAr": "نقطة نهاية ممر بيروت - المصنع شرقاً - مجدل عنجر",
    "usedFor": "Operational endpoint for Beirut-Masnaa corridor; Majdel Anjar used as Masnaa-area municipality proxy",
    "lat": 33.709475,
    "lng": 35.904975,
    "radiusKm": null,
    "sourceNote": "Existing municipality coordinate from cleaned dataset: Majdel Anjar / مجدل عنجر (Mun_ID M335); used as Masnaa-area proxy",
    "confidence": "Medium"
  },
  {
    "id": "coastal_south_endpoint",
    "nameEn": "Coastal South Endpoint - Mansouri",
    "nameAr": "نقطة نهاية الممر الساحلي جنوباً - المنصوري",
    "usedFor": "Operational endpoint for coastal south corridor",
    "lat": 33.178414,
    "lng": 35.205489,
    "radiusKm": null,
    "sourceNote": "Existing municipality coordinate from cleaned dataset: Mansouri / المنصوري (Mun_ID M559)",
    "confidence": "Medium"
  }
]
