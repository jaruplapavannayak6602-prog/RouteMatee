import { Router } from 'express'
import { z } from 'zod'
import { createClient } from '@supabase/supabase-js'
import {
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY,
  supabase,
  supabaseAdmin
} from '../config/supabase.js'
import { validate } from '../middleware/validate.js'

const router = Router()
const searchSchema = z.object({
  pickup: z.string().trim().min(2).max(160),
  destination: z.string().trim().min(2).max(160),

  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),

  passengers: z.coerce.number().int().min(1).max(4),

  journeyType: z.enum(['now', 'scheduled', 'commute']),

  // Pickup coordinates
  pickupLatitude: z.number().min(-90).max(90),
  pickupLongitude: z.number().min(-180).max(180),

  // Destination coordinates
  destinationLatitude: z.number().min(-90).max(90),
  destinationLongitude: z.number().min(-180).max(180)

}).refine(
  value => value.pickup.toLowerCase() !== value.destination.toLowerCase(),
  {
    message: 'Pickup and destination must be different.'
  }
)



// ==========================================
// 2. VALIDATE JOURNEY PUBLISHING INPUT
// ==========================================

const publishSchema = z.object({
  pickup: z.string().trim().min(2).max(160),
  destination: z.string().trim().min(2).max(160),

  pickupLatitude: z.number().min(-90).max(90),
  pickupLongitude: z.number().min(-180).max(180),

  destinationLatitude: z.number().min(-90).max(90),
  destinationLongitude: z.number().min(-180).max(180),

  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),

  availableSeats: z.coerce.number().int().min(1).max(4),
  estimatedFare: z.coerce.number().positive().max(100000).optional(),

  vehicleType: z.enum(['car', 'suv', 'sedan']).default('car')
}).refine(
  value => value.pickup.toLowerCase() !== value.destination.toLowerCase(),
  {
    message: 'Pickup and destination must be different.'
  }
)

// ==========================================
// 3. PUBLISH A NEW JOURNEY
// ==========================================

router.post('/publish', validate(publishSchema), async (req, res, next) => {
  try {
    if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY || !supabase) {
      return res.status(503).json({
        success: false,
        message: 'Supabase is not configured.'
      })
    }

    // Get the logged-in user's access token
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Please log in to publish a journey.'
      })
    }

    const token = authHeader.split(' ')[1]

    // Verify the user's identity
    const { data: userData, error: authError } =
      await supabase.auth.getUser(token)

    if (authError || !userData.user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid login session. Please log in again.'
      })
    }

    const userId = userData.user.id
    const body = req.validatedBody
    // Calculate the actual road route
const routeGeometry = await getRouteGeometry(
  body.pickupLatitude,
  body.pickupLongitude,
  body.destinationLatitude,
  body.destinationLongitude
)

if (!routeGeometry) {
  return res.status(503).json({
    success: false,
    message: 'Unable to calculate the road route. Please try again.'
  })
}

    // Create a Supabase client using the user's token
    const userSupabase = createClient(
      SUPABASE_URL,
      SUPABASE_PUBLISHABLE_KEY,
      {
        global: {
          headers: {
            Authorization: `Bearer ${token}`
          }
        },
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    // Save the journey
    const { data, error } = await userSupabase
      .from('journeys')
      .insert({
        user_id: userId,
        route_geometry: routeGeometry,
        pickup_location: body.pickup,
        drop_location: body.destination,
        pickup_latitude: body.pickupLatitude,
        pickup_longitude: body.pickupLongitude,
        destination_latitude: body.destinationLatitude,
        destination_longitude: body.destinationLongitude,
        departure_date: body.date,
        departure_time: body.time,
        available_seats: body.availableSeats,
        total_seats: body.availableSeats,
        estimated_fare: body.estimatedFare,
        vehicle_type: body.vehicleType,
        status: 'active'
      })
      .select()
      .single()

    if (error) {
      console.error('Journey publishing error:', error)

      return res.status(400).json({
        success: false,
        message: 'Unable to publish journey.'
      })
    }

    return res.status(201).json({
      success: true,
      message: 'Journey published successfully!',
      journey: data
    })

  } catch (error) {
    next(error)
  }
})
// Convert coordinates into readable addresses
const addressCache = new Map()

async function getReadableAddress(latitude, longitude) {
  const cacheKey = `${latitude},${longitude}`

  if (addressCache.has(cacheKey)) {
    return addressCache.get(cacheKey)
  }

  try {
    const url =
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'RouteMatee/1.0'
      }
    })

    if (!response.ok) {
      throw new Error('Address lookup failed')
    }

    const data = await response.json()
    const address = data.address || {}

    const locality =
      address.neighbourhood ||
      address.suburb ||
      address.quarter ||
      address.residential ||
      address.village ||
      ''

    const city =
      address.city ||
      address.town ||
      address.municipality ||
      address.county ||
      ''

    const parts = []

    function add(value) {
      if (
        value &&
        !parts.some(
          part => part.toLowerCase() === value.toLowerCase()
        )
      ) {
        parts.push(value)
      }
    }

    add(locality)

    if (
      data.name &&
      data.name.toLowerCase() !== locality.toLowerCase() &&
      data.name.toLowerCase() !== city.toLowerCase()
    ) {
      add(`Near ${data.name}`)
    }

    add(city)
    add(address.state)

    let result = parts.join(', ')

    if (address.postcode) {
      result += ` – ${address.postcode}`
    }

    result = result || data.display_name || 'Selected location'

    addressCache.set(cacheKey, result)

    return result

  } catch (error) {
    console.error('Address conversion error:', error)
    return null
  }
}
// ==========================================
// 3. SEARCH AVAILABLE JOURNEYS
// ==========================================

// ==========================================
// 4. SEARCH AVAILABLE JOURNEYS
// ==========================================

function calculateDistance(lat1, lon1, lat2, lon2) {
  const toRadians = value => value * Math.PI / 180

  const earthRadius = 6371

  const dLat = toRadians(lat2 - lat1)
  const dLon = toRadians(lon2 - lon1)

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
    Math.cos(toRadians(lat2)) *
    Math.sin(dLon / 2) ** 2

  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}
// Calculate actual road route using OSRM
async function getRouteGeometry(
  pickupLatitude,
  pickupLongitude,
  destinationLatitude,
  destinationLongitude
) {
  try {
    const url =
      `https://router.project-osrm.org/route/v1/driving/` +
      `${pickupLongitude},${pickupLatitude};` +
      `${destinationLongitude},${destinationLatitude}` +
      `?overview=full&geometries=geojson`

    const response = await fetch(url)

    if (!response.ok) {
      throw new Error('Road route service unavailable')
    }

    const data = await response.json()

    if (data.code !== 'Ok' || !data.routes?.length) {
      throw new Error('No road route found')
    }

    return data.routes[0].geometry

  } catch (error) {
    console.error('Route calculation error:', error)
    return null
  }
}
router.post('/search', validate(searchSchema), async (req, res, next) => {
  try {
    if (!supabase) {
      return res.status(503).json({
        success: false,
        message: 'Supabase is not configured.'
      })
    }

    const {
      pickup,
      destination,
      date,
      time,
      passengers,
      pickupLatitude,
      pickupLongitude,
      destinationLatitude,
      destinationLongitude
    } = req.validatedBody

    // Fetch active journeys for the selected date
    const { data, error } = await supabase
      .from('journeys')
      .select(`
        id,
        user_id,
        pickup_location,
        drop_location,
        pickup_latitude,
        pickup_longitude,
        destination_latitude,
        destination_longitude,
        departure_date,
        departure_time,
        available_seats,
        estimated_fare,
        vehicle_type
      `)
      .eq('departure_date', date)
      .gte('departure_time', time)
      .gte('available_seats', passengers)
      .eq('status', 'active')
      .not('pickup_latitude', 'is', null)
      .not('pickup_longitude', 'is', null)
      .not('destination_latitude', 'is', null)
      .not('destination_longitude', 'is', null)
      .order('departure_time', { ascending: true })

    if (error) {
      console.error('Journey search error:', error)

      return res.status(500).json({
        success: false,
        message: 'Unable to search journeys.'
      })
    }

   // Match journeys using pickup and destination proximity
const matchingJourneys = data.filter(journey => {
  const pickupDistance = calculateDistance(
    pickupLatitude,
    pickupLongitude,
    journey.pickup_latitude,
    journey.pickup_longitude
  )

  const destinationDistance = calculateDistance(
    destinationLatitude,
    destinationLongitude,
    journey.destination_latitude,
    journey.destination_longitude
  )

  return pickupDistance <= 15 && destinationDistance <= 15
})
// Fetch traveller names securely (never fetch phone or email here)
let profileMap = {}

if (supabaseAdmin && matchingJourneys.length > 0) {
  const userIds = [
    ...new Set(
      matchingJourneys
        .map(journey => journey.user_id)
        .filter(Boolean)
    )
  ]

  const { data: profiles, error: profileError } = await supabaseAdmin
    .from('profiles')
    .select('id, full_name, gender')
    .in('id', userIds)

  console.log('User IDs:', userIds)
  console.log('Profiles found:', profiles?.length || 0)
  console.log('Profile lookup error:', profileError)

  if (profileError) {
    console.error('Profile lookup error:', profileError)
  } else {
   profileMap = Object.fromEntries(
  profiles.map(profile => [
    profile.id,
    {
      full_name: profile.full_name,
      gender: profile.gender
    }
  ])
)
  }
}
// Convert old pinned coordinates into readable addresses
const matches = await Promise.all(
  matchingJourneys.map(async journey => {

    let pickupAddress = journey.pickup_location
    let destinationAddress = journey.drop_location

    if (/^Pinned location/i.test(pickupAddress || '')) {
      pickupAddress = await getReadableAddress(
        journey.pickup_latitude,
        journey.pickup_longitude
      ) || pickupAddress
    }

    if (/^Pinned location/i.test(destinationAddress || '')) {
      destinationAddress = await getReadableAddress(
        journey.destination_latitude,
        journey.destination_longitude
      ) || destinationAddress
    }

    return {
  ...journey,

  traveller_name: profileMap[journey.user_id]?.full_name || 'Traveller',
traveller_gender: profileMap[journey.user_id]?.gender || '',

  pickup_location: pickupAddress,
      drop_location: destinationAddress,

      pickup_distance_km: Number(
        calculateDistance(
          pickupLatitude,
          pickupLongitude,
          journey.pickup_latitude,
          journey.pickup_longitude
        ).toFixed(2)
      )
    }
  })
)

    return res.status(200).json({
      success: true,
      message: matches.length
        ? 'Available journeys found!'
        : 'No matching journeys found.',
      total: matches.length,
      matches
    })

  } catch (error) {
    next(error)
  }
})

export default router