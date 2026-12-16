import { useEffect, useState } from 'react'
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  useMap
} from 'react-leaflet'

import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

const customIcon = new L.Icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
})

const mapTypes = {
  standard: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors'
  }
}

function FitRoute({ positions }) {
  const map = useMap()

  useEffect(() => {
    if (positions.length > 1) {
      map.fitBounds(positions, {
        padding: [40, 40]
      })
    }
  }, [positions, map])

  return null
}

function getInstruction(step) {
  const type = step.maneuver?.type || 'continue'
  const modifier = step.maneuver?.modifier
  const road = step.name || 'the road'

  if (type === 'depart') return `Start towards ${road}`
  if (type === 'arrive') return 'Arrive at your destination'
  if (type === 'roundabout') return `Enter the roundabout towards ${road}`
  if (type === 'merge') return `Merge onto ${road}`
  if (type === 'fork') return `Keep ${modifier || 'ahead'} at the fork onto ${road}`
  if (type === 'on ramp') return `Take the ramp towards ${road}`
  if (type === 'off ramp') return `Take the exit towards ${road}`
  if (type === 'end of road') return `At the end of the road, turn ${modifier || 'ahead'}`
  if (type === 'new name') return `Continue onto ${road}`
  if (type === 'continue') return `Continue on ${road}`

  if (type === 'turn' || type === 'roundabout turn') {
    return `Turn ${modifier || 'ahead'} onto ${road}`
  }

  if (type === 'uturn') return `Make a U-turn onto ${road}`

  return `Continue on ${road}`
}

function formatDistance(meters) {
  if (meters < 1000) {
    return `${Math.round(meters)} m`
  }

  return `${(meters / 1000).toFixed(1)} km`
}

function formatDuration(seconds) {
  const minutes = Math.round(seconds / 60)

  if (minutes < 60) {
    return `${minutes} min`
  }

  const hours = Math.floor(minutes / 60)
  const remaining = minutes % 60

  return `${hours} hr ${remaining} min`
}

export default function RoutePreviewMap({
  pickup,
  destination
}) {
  const [route, setRoute] = useState([])
  const [directions, setDirections] = useState([])
  const [routeSummary, setRouteSummary] = useState(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const [showDirections, setShowDirections] = useState(false)

  const [mapType, setMapType] = useState('standard')

  useEffect(() => {
    if (!pickup || !destination) return

    let cancelled = false

    async function loadRoute() {
      setLoading(true)
      setError(false)
      setRoute([])
      setDirections([])
      setRouteSummary(null)

      try {
        const url =
          `https://router.project-osrm.org/route/v1/driving/` +
          `${pickup.longitude},${pickup.latitude};` +
          `${destination.longitude},${destination.latitude}` +
          `?overview=full&geometries=geojson&steps=true`

        const response = await fetch(url)

        if (!response.ok) {
          throw new Error('Route unavailable')
        }

        const data = await response.json()

        if (data.code !== 'Ok' || !data.routes?.length) {
          throw new Error('No road route found')
        }

        const selectedRoute = data.routes[0]

        const coordinates = selectedRoute.geometry.coordinates

        const steps = selectedRoute.legs.flatMap(leg =>
          leg.steps.map(step => ({
            instruction: getInstruction(step),
            distance: step.distance,
            duration: step.duration
          }))
        )

        if (!cancelled) {
          setRoute(
            coordinates.map(([lng, lat]) => [lat, lng])
          )

          setDirections(steps)

          setRouteSummary({
            distance: selectedRoute.distance,
            duration: selectedRoute.duration
          })
        }

      } catch (err) {
        console.error('Route preview error:', err)

        if (!cancelled) {
          setError(true)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadRoute()

    return () => {
      cancelled = true
    }
  }, [pickup, destination])

  const center = pickup
    ? [pickup.latitude, pickup.longitude]
    : [17.385, 78.4867]

  return (
    <div className="route-preview-container">
{loading && (
        <div className="route-map-message">
          Finding the best road route...
        </div>
      )}

      {error && (
        <div className="route-map-message">
          Unable to load the road route. Please try again.
        </div>
      )}

      <MapContainer
        center={center}
        zoom={12}
        scrollWheelZoom={false}
        className="route-preview-map"
      >
        <TileLayer
          key={mapType}
          attribution={mapTypes[mapType].attribution}
          url={mapTypes[mapType].url}
          maxZoom={19}
        />

        <Marker
          position={[pickup.latitude, pickup.longitude]}
          icon={customIcon}
        />

        <Marker
          position={[destination.latitude, destination.longitude]}
          icon={customIcon}
        />

        {route.length > 1 && (
          <>
            <Polyline
              positions={route}
              pathOptions={{
                color: '#B7E36A',
                weight: 10,
                opacity: 0.65
              }}
            />

            <Polyline
              positions={route}
              pathOptions={{
                color: '#123D2A',
                weight: 5,
                opacity: 1
              }}
            />

            <FitRoute positions={route} />
          </>
        )}
      </MapContainer>

      {routeSummary && (
        <div className="route-directions">

          <button
            type="button"
            className="directions-toggle"
            onClick={() => setShowDirections(!showDirections)}
          >
            <span>â†—</span>
            {showDirections ? 'Hide Directions' : 'Show Directions'}
            <span className="directions-arrow">
              {showDirections ? 'âˆ’' : '+'}
            </span>
          </button>

          <div className="route-summary">
            <div>
              <small>Total distance</small>
              <strong>{formatDistance(routeSummary.distance)}</strong>
            </div>

            <div>
              <small>Estimated travel time</small>
              <strong>{formatDuration(routeSummary.duration)}</strong>
            </div>
          </div>

          {showDirections && (
            <div className="directions-list">

              <h4>Driving Directions</h4>

              {directions.map((step, index) => (
                <div className="direction-step" key={index}>
                  <span className="direction-number">
                    {index + 1}
                  </span>

                  <div className="direction-content">
                    <strong>{step.instruction}</strong>
                    <small>{formatDistance(step.distance)}</small>
                  </div>
                </div>
              ))}

            </div>
          )}

        </div>
      )}

    </div>
  )
}



