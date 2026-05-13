import { useEffect, useMemo } from 'react'
import {
  Circle,
  GeoJSON,
  MapContainer,
  Marker,
  Polygon,
  Popup,
  TileLayer,
  Tooltip,
  useMap,
} from 'react-leaflet'
import L from 'leaflet'
import {
  findLocationCoordinates,
  LEBANON_CENTER,
} from '../data/locationCoordinates'
import { lebanonBoundaryGeoJson } from '../data/lebanonBoundary'
import './ZoneMap.css'

const ZONE_A_CENTER = [33.9, 35.475]
const LEBANON_MAP_CENTER = [LEBANON_CENTER.lat, LEBANON_CENTER.lng]
const LEBANON_DISPLAY_BOUNDS = [
  [33.0, 35.05],
  [34.75, 36.75],
]

const FIT_PADDING = {
  desktop: [8, 8],
  mobile: [4, 4],
}

const COASTAL_CORRIDOR_POLYGON = [
  [34.47, 35.79],
  [34.36, 35.72],
  [34.18, 35.58],
  [33.92, 35.44],
  [33.62, 35.32],
  [33.28, 35.14],
  [33.21, 35.24],
  [33.52, 35.42],
  [33.84, 35.55],
  [34.1, 35.69],
  [34.33, 35.83],
  [34.43, 35.9],
]

const MASNAA_CORRIDOR_POLYGON = [
  [33.94, 35.45],
  [33.89, 35.55],
  [33.85, 35.72],
  [33.84, 35.92],
  [33.78, 36.08],
  [33.72, 36.04],
  [33.78, 35.88],
  [33.79, 35.7],
  [33.84, 35.52],
  [33.89, 35.42],
]

const ZONE_B_CITY_CIRCLES = [
  { name: 'Tripoli', center: [34.44, 35.84], radius: 8000 },
  { name: 'Saida / Sidon', center: [33.56, 35.37], radius: 8000 },
  { name: 'Sour / Tyre', center: [33.27, 35.2], radius: 8000 },
  { name: 'Zahle', center: [33.85, 35.9], radius: 6000 },
]

function selected(zone, zoneName) {
  return zone === zoneName
}

function zoneCStyle(zone) {
  return {
    color: 'rgba(15, 23, 42, 0.45)',
    fillOpacity: 0,
    opacity: selected(zone, 'C') ? 0.78 : 0.65,
    weight: selected(zone, 'C') ? 1.6 : 1.25,
  }
}

function zoneAStyle(zone) {
  return {
    color: '#dc2626',
    fillColor: '#ef4444',
    fillOpacity: selected(zone, 'A') ? 0.24 : 0.16,
    opacity: selected(zone, 'A') ? 1 : 0.72,
    weight: selected(zone, 'A') ? 2.8 : 2.5,
  }
}

function zoneBPolygonStyle(zone, dashed = false) {
  return {
    color: '#0284c7',
    dashArray: dashed ? '10 8' : null,
    fillColor: '#38bdf8',
    fillOpacity: selected(zone, 'B') ? 0.18 : 0.1,
    lineCap: 'round',
    lineJoin: 'round',
    opacity: selected(zone, 'B') ? 0.95 : 0.62,
    weight: selected(zone, 'B') ? 4 : 3,
  }
}

function zoneBCityStyle(zone) {
  return {
    color: '#0284c7',
    dashArray: '6 6',
    fillColor: '#38bdf8',
    fillOpacity: selected(zone, 'B') ? 0.15 : 0.08,
    opacity: selected(zone, 'B') ? 0.9 : 0.58,
    weight: selected(zone, 'B') ? 3 : 2,
  }
}

function createMarkerIcon() {
  return L.divIcon({
    className: 'zone-leaflet-marker',
    html: '<span aria-hidden="true"></span>',
    iconAnchor: [11, 11],
    iconSize: [22, 22],
    popupAnchor: [0, -12],
  })
}

function FitLebanonOverview() {
  const map = useMap()

  useEffect(() => {
    const padding =
      window.matchMedia?.('(max-width: 620px)').matches
        ? FIT_PADDING.mobile
        : FIT_PADDING.desktop

    map.fitBounds(LEBANON_DISPLAY_BOUNDS, {
      animate: false,
      padding,
    })
  }, [map])

  return null
}

function getMarkerSourceText(source) {
  return {
    caza: 'caza-level approximate coordinates',
    country: 'country-level fallback coordinates',
    governorate: 'governorate-level approximate coordinates',
    municipality: 'selected municipality coordinates',
    zone: 'zone default coordinates',
  }[source]
}

function ZoneLegend({ selectedZone }) {
  return (
    <div className="zone-map-legend" aria-label="Zone legend">
      <span className={selectedZone === 'A' ? 'selected' : ''}>
        <i className="legend-zone-a" /> Zone A - Beirut Metropolitan Radius
      </span>
      <span className={selectedZone === 'B' ? 'selected' : ''}>
        <i className="legend-zone-b" /> Zone B - Coastal Corridor,
        Beirut-Masnaa Corridor & City Radii
      </span>
      <span className={selectedZone === 'C' ? 'selected' : ''}>
        <i className="legend-zone-c" /> Zone C - Rest of Lebanon
      </span>
      <span>
        <i className="legend-line legend-coastal" /> Coastal Corridor
      </span>
      <span>
        <i className="legend-line legend-masnaa" /> Beirut-Masnaa Corridor
      </span>
      <span>
        <i className="legend-radius" /> City Radius (Zone B)
      </span>
    </div>
  )
}

function ZoneMap({
  zone,
  governorate,
  caza,
  municipality,
  municipalityName,
}) {
  const selectedZone = ['A', 'B', 'C'].includes(zone) ? zone : null
  const markerLookup = useMemo(
    () =>
      findLocationCoordinates({
        governorate,
        caza,
        municipality,
        municipalityName,
        zone: selectedZone,
      }),
    [caza, governorate, municipality, municipalityName, selectedZone],
  )
  const markerIcon = useMemo(() => createMarkerIcon(), [])
  const markerPosition = markerLookup?.coordinates
    ? [markerLookup.coordinates.lat, markerLookup.coordinates.lng]
    : null
  const markerIsApproximate =
    markerLookup?.source && markerLookup.source !== 'municipality'

  return (
    <section className="zone-map-card" aria-label="Indicative IPZ zone map">
      <div className="zone-map-heading">
        <span>Interactive zone illustration</span>
        <h2>
          {selectedZone
            ? `Indicative zone: Zone ${selectedZone}`
            : 'Indicative zone not available'}
        </h2>
      </div>

      <div className="zone-map-leaflet-shell">
        <MapContainer
          attributionControl
          center={LEBANON_MAP_CENTER}
          className="zone-map-leaflet"
          doubleClickZoom
          maxBounds={LEBANON_DISPLAY_BOUNDS}
          maxBoundsViscosity={1}
          maxZoom={12}
          minZoom={8}
          scrollWheelZoom
          zoom={8}
          zoomControl
        >
          <TileLayer
            attribution="&copy; OpenStreetMap contributors &copy; CARTO"
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          />
          <GeoJSON
            data={lebanonBoundaryGeoJson}
            pathOptions={zoneCStyle(selectedZone)}
          />

          <Polygon
            pathOptions={zoneBPolygonStyle(selectedZone)}
            positions={COASTAL_CORRIDOR_POLYGON}
          >
            <Tooltip direction="center" opacity={0.88} sticky>
              Coastal Corridor
            </Tooltip>
          </Polygon>

          <Polygon
            pathOptions={zoneBPolygonStyle(selectedZone, true)}
            positions={MASNAA_CORRIDOR_POLYGON}
          >
            <Tooltip direction="center" opacity={0.88} sticky>
              Beirut-Masnaa Corridor
            </Tooltip>
          </Polygon>

          {ZONE_B_CITY_CIRCLES.map((city) => (
            <Circle
              center={city.center}
              key={city.name}
              pathOptions={zoneBCityStyle(selectedZone)}
              radius={city.radius}
            >
              <Tooltip opacity={0.88} sticky>
                {city.name} city radius
              </Tooltip>
            </Circle>
          ))}

          <Circle
            center={ZONE_A_CENTER}
            pathOptions={zoneAStyle(selectedZone)}
            radius={12000}
          >
            <Tooltip opacity={0.88} sticky>
              Beirut Metropolitan Radius
            </Tooltip>
          </Circle>

          {markerPosition ? (
            <Marker icon={markerIcon} position={markerPosition}>
              <Popup>
                <strong>Selected location: {markerLookup.label}</strong>
                <br />
                {selectedZone ? `Indicative zone: Zone ${selectedZone}` : null}
                {markerIsApproximate ? (
                  <>
                    <br />
                    Approximate marker
                  </>
                ) : null}
              </Popup>
            </Marker>
          ) : null}

          <FitLebanonOverview />
        </MapContainer>
      </div>

      <ZoneLegend selectedZone={selectedZone} />

      <p className="zone-map-caption">
        Your selected location appears to fall under{' '}
        {selectedZone ? `Zone ${selectedZone}` : 'the inferred IPZ zone'}.
      </p>
      <p className="zone-map-caption zone-map-caption-muted">
        Map boundaries and marker location are indicative for prototype
        purposes.
        {markerIsApproximate ? (
          <>
            {' '}
            Marker uses {getMarkerSourceText(markerLookup.source)}.
          </>
        ) : null}
      </p>
    </section>
  )
}

export default ZoneMap
