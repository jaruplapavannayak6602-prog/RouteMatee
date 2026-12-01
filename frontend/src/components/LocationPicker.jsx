import { useState } from 'react'
import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents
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

const defaultPosition = [17.385, 78.4867]

// Convert map coordinates into a readable address
function formatLocationName(data) {
  const address = data.address || {}

  const locality =
    address.neighbourhood ||
    address.suburb ||
    address.quarter ||
    address.residential ||
    address.village ||
    address.hamlet ||
    address.town ||
    ''

  const landmark = data.name || ''

  const city =
    address.city ||
    address.town ||
    address.municipality ||
    address.village ||
    address.county ||
    ''

  const state = address.state || ''
  const postcode = address.postcode || ''

  const parts = []

  function addPart(value) {
    if (
      value &&
      !parts.some(
        part => part.toLowerCase() === value.toLowerCase()
      )
    ) {
      parts.push(value)
    }
  }

  addPart(locality)

  if (
    landmark &&
    landmark.toLowerCase() !== locality.toLowerCase() &&
    landmark.toLowerCase() !== city.toLowerCase()
  ) {
    addPart(`Near ${landmark}`)
  }

  addPart(city)
  addPart(state)
  addPart(postcode)

  return parts.length
    ? parts.join(', ').replace(
        /, (\d{6})$/,
        ' – $1'
      )
    : data.display_name || 'Selected location'
}

// Get the address using latitude and longitude
async function reverseGeocode(lat, lng) {
  const response = await fetch(
    `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
  )

  if (!response.ok) {
    throw new Error('Address lookup failed.')
  }

  const data = await response.json()

  return formatLocationName(data)
}

// Update the selected map location
async function updateSelectedLocation(
  lat,
  lng,
  setPosition,
  setLocationName,
  onSelect
) {
  setPosition([lat, lng])
  setLocationName('Finding address...')

  try {
    const name = await reverseGeocode(lat, lng)

    setLocationName(name)

    onSelect?.({
      name,
      latitude: lat,
      longitude: lng
    })
  } catch (error) {
    console.error('Reverse geocoding error:', error)

    const name = `Pinned location (${lat.toFixed(5)}, ${lng.toFixed(5)})`

    setLocationName(name)

    onSelect?.({
      name,
      latitude: lat,
      longitude: lng
    })
  }
}

function MapClickHandler({
  position,
  setPosition,
  setLocationName,
  onSelect
}) {
  useMapEvents({
    click(event) {
      const { lat, lng } = event.latlng

      updateSelectedLocation(
        lat,
        lng,
        setPosition,
        setLocationName,
        onSelect
      )
    }
  })

  return (
    <Marker
      position={position}
      icon={customIcon}
      draggable={true}
      eventHandlers={{
        dragend(event) {
          const marker = event.target
          const { lat, lng } = marker.getLatLng()

          updateSelectedLocation(
            lat,
            lng,
            setPosition,
            setLocationName,
            onSelect
          )
        }
      }}
    />
  )
}

export default function LocationPicker({
  title = 'Choose location',
  onSelect
}) {
  const [position, setPosition] = useState(defaultPosition)
  const [locationName, setLocationName] = useState('')
  const [search, setSearch] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function searchLocation(e) {
    e.preventDefault()

    if (!search.trim()) {
      setError('Please enter a location.')
      return
    }

    setLoading(true)
    setError('')
    setResults([])

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=5&q=${encodeURIComponent(search)}`
      )

      if (!response.ok) {
        throw new Error('Location search failed.')
      }

      const data = await response.json()

      if (!data.length) {
        setError('No locations found. Try another search.')
      } else {
        setResults(data)
      }
    } catch {
      setError('Unable to search locations. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function chooseResult(item) {
    const lat = Number(item.lat)
    const lng = Number(item.lon)

    const name = formatLocationName(item)

    setPosition([lat, lng])
    setLocationName(name)
    setSearch(name)
    setResults([])
    setError('')

    onSelect?.({
      name,
      latitude: lat,
      longitude: lng
    })
  }

  return (
    <div className="location-picker">
      <h3>{title}</h3>

      <form onSubmit={searchLocation} className="location-search">
        <input
          type="text"
          placeholder="Search city, area or landmark..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {error && <p className="location-error">{error}</p>}

      {results.length > 0 && (
        <div className="location-results">
          {results.map((item) => (
            <button
              type="button"
              key={item.place_id}
              onClick={() => chooseResult(item)}
            >
              {item.display_name}
            </button>
          ))}
        </div>
      )}

      <p className="map-instruction">
        Click anywhere on the map to place your pin.
        You can also drag the pin to adjust it.
      </p>

      <MapContainer
        center={position}
        zoom={12}
        scrollWheelZoom={true}
        className="location-map"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapClickHandler
          position={position}
          setPosition={setPosition}
          setLocationName={setLocationName}
          onSelect={onSelect}
        />
      </MapContainer>

      {locationName && (
        <div className="selected-location">
          <strong>Selected Location</strong>
          <p>{locationName}</p>
        </div>
      )}
    </div>
  )
}