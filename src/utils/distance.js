function getCoordinate(point, shortKey, longKey) {
  const value = point?.[shortKey] ?? point?.[longKey]
  const numericValue = Number(value)

  return Number.isFinite(numericValue) ? numericValue : null
}

export function distanceKm(pointA, pointB) {
  const latA = getCoordinate(pointA, 'lat', 'latitude')
  const lngA = getCoordinate(pointA, 'lng', 'longitude')
  const latB = getCoordinate(pointB, 'lat', 'latitude')
  const lngB = getCoordinate(pointB, 'lng', 'longitude')

  if (latA === null || lngA === null || latB === null || lngB === null) {
    return null
  }

  const earthRadiusKm = 6371
  const degreesToRadians = Math.PI / 180
  const deltaLat = (latB - latA) * degreesToRadians
  const deltaLng = (lngB - lngA) * degreesToRadians
  const originLat = latA * degreesToRadians
  const targetLat = latB * degreesToRadians

  const haversineValue =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(originLat) *
      Math.cos(targetLat) *
      Math.sin(deltaLng / 2) ** 2

  return (
    earthRadiusKm *
    2 *
    Math.atan2(Math.sqrt(haversineValue), Math.sqrt(1 - haversineValue))
  )
}
