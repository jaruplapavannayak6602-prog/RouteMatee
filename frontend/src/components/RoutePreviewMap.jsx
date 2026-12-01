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

export default function RoutePreviewMap({
  pickup,
  destination
}) {
  const [route, setRoute] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!pickup || !destination) return

    let cancelled = false

    async function loadRoute() {
      setLoading(true)
      setError(false)
      setRoute([])

      try {
        const url =
          `https://router.project-osrm.org/route/v1/driving/` +
          `${pickup.longitude},${pickup.latitude};` +
          `${destination.longitude},${destination.latitude}` +
          `?overview=full&geometries=geojson`

        const response = await fetch(url)

        if (!response.ok) {
          throw new Error('Route unavailable')
        }

        const data = await response.json()

        if (data.code !== 'Ok' || !data.routes?.length) {
          throw new Error('No road route found')
        }

        const coordinates = data.routes[0].geometry.coordinates

        if (!cancelled) {
          setRoute(
            coordinates.map(([lng, lat]) => [lat, lng])
          )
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
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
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

    </div>
  )
}