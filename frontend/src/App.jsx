import { useState, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowRight, ArrowUpRight, MapPin, CalendarDays, Clock3, Users,
  ShieldCheck, Route, MessageCircle, Wallet, Menu, X, Leaf, CarFront,
  CheckCircle2, Navigation, ChevronDown
} from 'lucide-react'
import { searchJourneys, publishJourney } from './lib/api'
import Auth from './components/Auth'
import { supabase } from './lib/supabase'
import LocationPicker from './components/LocationPicker'
import RoutePreviewMap from './components/RoutePreviewMap'
import About from './components/About'
import Safety from './components/Safety'
import Privacy from './components/Privacy'
import Terms from './components/Terms'
import FAQs from './components/FAQs'
export default function App() {
  const location = useLocation()
  const dateInputRef = useRef(null)
    // FORM STATE
  const [form, setForm] = useState({
    pickup: '',
    destination: '',
    date: '',
    time: '',
    passengers: '1'
  })

  const [type, setType] = useState('scheduled')
  const [formMode, setFormMode] = useState('search')

const [publishDetails, setPublishDetails] = useState({
  availableSeats: '3',
  estimatedFare: '',
  vehicleType: 'car'
})

  const [status, setStatus] = useState({
    loading: false,
    message: '',
    error: false
  })
  // MATCHING JOURNEYS
const [matchingJourneys, setMatchingJourneys] = useState([])
// BOOKING BUTTON STATUS
const [sentBookingIds, setSentBookingIds] = useState([])
const [bookingSubmittingId, setBookingSubmittingId] = useState(null)
const [bookingMessages, setBookingMessages] = useState({})
// PUBLISHER BOOKING REQUESTS
const [bookingRequests, setBookingRequests] = useState([])
const [myPublishedJourneys, setMyPublishedJourneys] = useState([])
const [publishedJourneysLoading, setPublishedJourneysLoading] = useState(false)
// PASSENGER BOOKING REQUESTS
const [passengerRequests, setPassengerRequests] = useState([])
const [showPreviousRides, setShowPreviousRides] = useState(false)
const [showNotifications, setShowNotifications] = useState(false)
const [showPublishedJourneys, setShowPublishedJourneys] = useState(false)
const [tripToCancel, setTripToCancel] = useState(null)
const [cancellingTrip, setCancellingTrip] = useState(false)
const [showMyProfile, setShowMyProfile] = useState(false)
const [currentTime, setCurrentTime] = useState(Date.now())

// Update the clock every minute for automatic ride archiving
useEffect(() => {
  const timer = setInterval(() => {
    setCurrentTime(Date.now())
  }, 60000)

  return () => clearInterval(timer)
}, [])

// CHECK WHETHER A BOOKING SHOULD BE VISIBLE ON HOME
const isVisibleOnHome = (booking) => {
  const status = booking.booking_status
  const oneHour = 60 * 60 * 1000

  if (status === 'accepted') {
  if (!booking.departure_date || !booking.departure_time) return false

  const departureTime = new Date(
    `${booking.departure_date}T${booking.departure_time}`
  ).getTime()

  if (!Number.isFinite(departureTime)) return false

  const acceptedAt = new Date(
    booking.updated_at || booking.created_at
  ).getTime()

  if (!Number.isFinite(acceptedAt)) return false

  return (
    currentTime >= acceptedAt &&
    currentTime <= departureTime + 3 * oneHour
  )
}

  if (
    status === 'pending' ||
    status === 'rejected' ||
    status === 'cancelled' ||
    status === 'trip_cancelled'
  ) {
    const timestamp =
      status === 'pending'
        ? booking.created_at || booking.requested_at
        : booking.updated_at || booking.created_at || booking.requested_at

    if (!timestamp) return false

    const changedTime = new Date(timestamp).getTime()

    if (!Number.isFinite(changedTime)) return false

    return currentTime < changedTime + oneHour
  }

  return false
}
// RIDE RATING STATE
const [rideRatings, setRideRatings] = useState({})
const [ratingSubmittingId, setRatingSubmittingId] = useState(null)
const [savedRatings, setSavedRatings] = useState([])
const [passengerBookingLoading, setPassengerBookingLoading] = useState(false)
const [bookingLoading, setBookingLoading] = useState(false)
// PUBLISHER NOTIFICATIONS
const [notifications, setNotifications] = useState([])
const [notificationLoading, setNotificationLoading] = useState(false)
 // AUTHENTICATION STATE
const [authUser, setAuthUser] = useState(null)
const [showAuth, setShowAuth] = useState(false)
const [showProfileMenu, setShowProfileMenu] = useState(false)
const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)
const [showManageAccount, setShowManageAccount] = useState(false)
useEffect(() => {
  if (window.location.hash === '#profile') {
    if (authUser) {
      setShowMyProfile(true)
    } else {
      setShowAuth(true)
    }
  }
}, [authUser])

// PROFILE COMPLETION STATE
const [showProfileCompletion, setShowProfileCompletion] = useState(false)
const [profileName, setProfileName] = useState('')
const [profilePhone, setProfilePhone] = useState('')
const [profileGender, setProfileGender] = useState('')
const [profileSaving, setProfileSaving] = useState(false)
// TERMS & CONDITIONS ACCEPTANCE STATE
const [showTermsAcceptance, setShowTermsAcceptance] = useState(false)
const [termsCheckboxAccepted, setTermsCheckboxAccepted] = useState(false)
const [termsSaving, setTermsSaving] = useState(false)
const [needsTermsAcceptance, setNeedsTermsAcceptance] = useState(false)
  // MENU STATE
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mobileProfileOpen, setMobileProfileOpen] = useState(false)

  // MAP LOCATION STATE
  const [showLocationPicker, setShowLocationPicker] = useState(false)
  const [locationType, setLocationType] = useState('pickup')

  const [locationCoordinates, setLocationCoordinates] = useState({
    pickup: null,
    destination: null
  })

  // JOURNEY TYPES
  const journeyTypes = [
    {
      id: 'now',
      title: 'Leaving now',
      desc: 'Find a ride starting soon',
      tag: 'NOW',
      icon: CarFront
    },
    {
      id: 'scheduled',
      title: 'Schedule a ride',
      desc: 'Plan your journey in advance',
      tag: 'PLAN AHEAD',
      icon: CalendarDays
    },
    {
      id: 'commute',
      title: 'Daily commute',
      desc: 'Find regular travel partners',
      tag: 'ROUTINE',
      icon: Route
    }
  ]

  // HOW IT WORKS
 const steps = [
  [1, 'Enter your route', 'Choose your pickup and destination on the map.'],
  [2, 'Choose your journey', 'Select Leaving Now, Schedule a Ride or Daily Commute.'],
  [3, 'Find travel partners', 'Discover people travelling in the same direction.'],
  [4, 'Compare journeys', 'Explore matching routes, timings and available seats.'],
  [5, 'Connect with travellers', 'Send a request and coordinate your journey.'],
  [6, 'Share the ride', 'Travel together and split the transportation cost.']
]
  // FEATURES
  const features = [
    {
      icon: MapPin,
      title: 'Smart route discovery',
      desc: 'Find people travelling along your route.'
    },
    {
      icon: Wallet,
      title: 'Share travel costs',
      desc: 'Connect with others and split the journey expenses.'
    },
    {
      icon: ShieldCheck,
      title: 'Travel with confidence',
      desc: 'Connect through your registered account.'
    }
  ]

  // UPDATE FORM FIELDS
  function update(field) {
    return e => setForm(prev => ({
      ...prev,
      [field]: e.target.value
    }))
  }
// HANDLE JOURNEY TYPE SELECTION
// HANDLE JOURNEY TYPE SELECTION
async function handleJourneyTypeSelect(selectedType) {
  setType(selectedType)
  setMatchingJourneys([])
  setStatus({ loading: false, message: '', error: false })

  // DAILY COMMUTE
  if (selectedType === 'commute') {
    if (!authUser) {
      setStatus({
        loading: false,
        message: 'Please sign in to use Daily Commute.',
        error: true
      })
      setShowAuth(true)
      return
    }

    setStatus({
      loading: true,
      message: 'Loading your regular route...',
      error: false
    })

    try {
      const { data, error } = await supabase
        .from('regular_commutes')
        .select('*')
        .eq('user_id', authUser.id)
        .maybeSingle()

      if (error) throw error

      if (data) {
        setForm(prev => ({
          ...prev,
          pickup: data.pickup,
          destination: data.destination
        }))

        setLocationCoordinates({
          pickup: {
            latitude: data.pickup_latitude,
            longitude: data.pickup_longitude
          },
          destination: {
            latitude: data.destination_latitude,
            longitude: data.destination_longitude
          }
        })

        setStatus({
          loading: false,
          message: 'Your regular route has been loaded!',
          error: false
        })
      } else {
        setForm(prev => ({
          ...prev,
          pickup: '',
          destination: ''
        }))

        setLocationCoordinates({
          pickup: null,
          destination: null
        })

        setStatus({
          loading: false,
          message: 'Select your regular pickup and destination using the map. We will save them automatically.',
          error: false
        })
      }
    } catch (error) {
      console.error('Daily commute loading error:', error)

      setStatus({
        loading: false,
        message: 'Could not load your regular route. Please try again.',
        error: true
      })
    }

    return
  }

  // LEAVING NOW
  if (selectedType === 'now') {
    const now = new Date()

    const today =
      `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

    const currentTime =
      `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

    setForm(prev => ({
      ...prev,
      date: today,
      time: currentTime
    }))
  }

 // SCHEDULE A RIDE
if (selectedType === 'scheduled') {
  const dateInput = dateInputRef.current

  if (dateInput) {
    dateInput.focus()

    setTimeout(() => {
      try {
        dateInput.showPicker()
      } catch (error) {
        console.log('Mobile date picker requires a direct tap.')
      }
    }, 100)
   }
}

} // End of handleJourneyTypeSelect

// OPEN MAP
function openLocationPicker(type) {
    setLocationType(type)
    setShowLocationPicker(true)
  }

  // SAVE SELECTED LOCATION
  async function handleLocationSelect(location) {
  const nextForm = {
    ...form,
    [locationType]: location.name
  }

  const nextCoordinates = {
    ...locationCoordinates,
    [locationType]: {
      latitude: location.latitude,
      longitude: location.longitude
    }
  }

  setForm(nextForm)
  setLocationCoordinates(nextCoordinates)

  // Save when both regular commute locations are selected
  if (
    type === 'commute' &&
    nextCoordinates.pickup &&
    nextCoordinates.destination &&
    authUser
  ) {
    setStatus({
      loading: true,
      message: 'Saving your regular route...',
      error: false
    })

    try {
      const { error } = await supabase
        .from('regular_commutes')
        .upsert({
          user_id: authUser.id,
          pickup: nextForm.pickup,
          destination: nextForm.destination,
          pickup_latitude: nextCoordinates.pickup.latitude,
          pickup_longitude: nextCoordinates.pickup.longitude,
          destination_latitude: nextCoordinates.destination.latitude,
          destination_longitude: nextCoordinates.destination.longitude
        }, {
          onConflict: 'user_id'
        })

      if (error) throw error

      setStatus({
        loading: false,
        message: 'Your regular commute has been saved successfully!',
        error: false
      })
    } catch (error) {
      console.error('Daily commute saving error:', error)

      setStatus({
        loading: false,
        message: 'Could not save your regular route. Please try again.',
        error: true
      })
    }
  }
}

  // CHECK LOGIN SESSION AND SAVE GOOGLE PROFILE
useEffect(() => {
  let mounted = true

  async function processUser(user) {
    if (!user || !mounted) return

    try {
      // Check whether Google signup details are waiting
      const pendingData = localStorage.getItem('pendingGoogleProfile')

      if (pendingData) {
        const pendingProfile = JSON.parse(pendingData)

        setProfileName(pendingProfile.name || '')
        setProfilePhone(pendingProfile.phone || '')

        const { error } = await supabase
          .from('profiles')
          .upsert({
  id: user.id,
  full_name: pendingProfile.name,
  phone: pendingProfile.phone,
  gender: pendingProfile.gender,
  email: user.email,
  terms_accepted: pendingProfile.terms_accepted,
  terms_accepted_at: pendingProfile.terms_accepted_at,
  terms_version: pendingProfile.terms_version,
  privacy_version: pendingProfile.privacy_version
}, {
  onConflict: 'id'
})

        if (error) throw error

        localStorage.removeItem('pendingGoogleProfile')
        setShowProfileCompletion(false)
        return
      }

      // Otherwise, check the existing profile
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('full_name, phone, gender, terms_accepted, terms_accepted_at, terms_version, privacy_version')
        .eq('id', user.id)
        .maybeSingle()

      if (error) throw error

     const termsAreCurrent =
  profile?.terms_accepted === true &&
  profile?.terms_version === '1.0' &&
  profile?.privacy_version === '1.0'
  setNeedsTermsAcceptance(!termsAreCurrent)
setProfileGender(profile?.gender || '')
if (!profile || !profile.full_name || !profile.phone || !profile.gender) {
  setProfileName(
    profile?.full_name ||
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    ''
  )

  setProfilePhone(
    profile?.phone ||
    user.user_metadata?.phone ||
    ''
  )
  setProfileGender(
  profile?.gender ||
  user.user_metadata?.gender ||
  ''
)

  setShowProfileCompletion(true)
  setShowTermsAcceptance(false)
} else {
  setShowProfileCompletion(false)
setShowTermsAcceptance(!termsAreCurrent)
}

    } catch (error) {
      console.error('Profile processing error:', error)
      setShowProfileCompletion(true)
    }
  }

  // Get existing session
  supabase.auth.getSession().then(({ data: { session } }) => {
    if (!mounted) return

    const user = session?.user ?? null
    setAuthUser(user)

    if (user) {
      setTimeout(() => processUser(user), 0)
    }
  })

  // Listen for login and logout
  const {
    data: { subscription }
  } = supabase.auth.onAuthStateChange((_event, session) => {
    const user = session?.user ?? null

    if (!mounted) return

    setAuthUser(user)

    if (!user) {
      setShowProfileCompletion(false)
      return
    }

    setTimeout(() => processUser(user), 0)
  })

  return () => {
    mounted = false
    subscription.unsubscribe()
  }
}, [])
  // SAVE GOOGLE USER PROFILE
async function handleProfileCompletion(e) {
  e.preventDefault()

  if (!authUser) return

 if (!profileName.trim() || !profilePhone.trim() || !profileGender) {
  alert('Please enter your name, mobile number, and select your gender.')
  return
}

  setProfileSaving(true)

  try {
    const { error } = await supabase
      .from('profiles')
      .upsert({
        id: authUser.id,
        full_name: profileName.trim(),
        phone: profilePhone.trim(),
        gender: profileGender,
        email: authUser.email
      }, {
        onConflict: 'id'
      })

   if (error) throw error

setProfileGender(profileGender)
setShowProfileCompletion(false)

if (needsTermsAcceptance) {
  setShowTermsAcceptance(true)
}

alert('Your profile has been saved successfully!')

  } catch (error) {
    console.error('Profile saving error:', error)
    alert(error.message)
  } finally {
    setProfileSaving(false)
  }
}

// SAVE TERMS & CONDITIONS ACCEPTANCE
async function handleTermsAcceptance() {
  if (!authUser || !termsCheckboxAccepted) return

  setTermsSaving(true)

  try {
    const acceptedAt = new Date().toISOString()

    const { error } = await supabase
      .from('profiles')
      .update({
        terms_accepted: true,
        terms_accepted_at: acceptedAt,
        terms_version: '1.0',
        privacy_version: '1.0'
      })
      .eq('id', authUser.id)

    if (error) throw error

    setShowTermsAcceptance(false)
    setTermsCheckboxAccepted(false)
    setNeedsTermsAcceptance(false)

    alert('Thank you! Your acceptance has been saved.')

  } catch (error) {
    console.error('Terms acceptance error:', error)
    alert(error.message)
  } finally {
    setTermsSaving(false)
  }
}
async function submit(e) {
  e.preventDefault()
  alert('Search button clicked!')

  setMatchingJourneys([])

  if (!form.pickup.trim() || !form.destination.trim()) {
    setStatus({
      loading: false,
      message: 'Please select both pickup and destination locations.',
      error: true
    })
    return
  }

  if (
    form.pickup.trim().toLowerCase() ===
    form.destination.trim().toLowerCase()
  ) {
    setStatus({
      loading: false,
      message: 'Pickup and destination must be different.',
      error: true
    })
    return
  }

  if (!locationCoordinates.pickup || !locationCoordinates.destination) {
    setStatus({
      loading: false,
      message: 'Please select both locations using the map.',
      error: true
    })
    return
  }

  setStatus({ loading: true, message: '', error: false })

  try {
    const result = await searchJourneys({
      ...form,
      journeyType: type,

      pickupLatitude: locationCoordinates.pickup.latitude,
      pickupLongitude: locationCoordinates.pickup.longitude,

      destinationLatitude: locationCoordinates.destination.latitude,
      destinationLongitude: locationCoordinates.destination.longitude
    })

    const journeys = Array.isArray(result.matches)
      ? result.matches
      : []

// Backend already includes the traveller's name
setMatchingJourneys(journeys)

    setStatus({
      loading: false,
      message: journeys.length
        ? `${journeys.length} matching journey(s) found!`
        : 'No matching journeys found.',
      error: false
    })

  } catch (err) {
    setMatchingJourneys([])

    setStatus({
      loading: false,
      message: `${err.message} Make sure the backend is running.`,
      error: true
    })
  }
}
// PUBLISH A JOURNEY
async function handlePublishJourney(e) {
  e.preventDefault()

  if (!authUser) {
    setShowAuth(true)
    setStatus({
      loading: false,
      message: 'Please log in before publishing your journey.',
      error: true
    })
    return
  }

  if (!form.pickup || !form.destination || !form.date || !form.time) {
    setStatus({
      loading: false,
      message: 'Please complete all journey details.',
      error: true
    })
    return
  }

  if (!locationCoordinates.pickup || !locationCoordinates.destination) {
    setStatus({
      loading: false,
      message: 'Please select pickup and destination using the map.',
      error: true
    })
    return
  }

  setStatus({ loading: true, message: '', error: false })

  try {
    const result = await publishJourney({
      pickup: form.pickup,
      destination: form.destination,

      pickupLatitude: locationCoordinates.pickup.latitude,
      pickupLongitude: locationCoordinates.pickup.longitude,

      destinationLatitude: locationCoordinates.destination.latitude,
      destinationLongitude: locationCoordinates.destination.longitude,

      date: form.date,
      time: form.time,

      availableSeats: Number(publishDetails.availableSeats),
      estimatedFare: publishDetails.estimatedFare
        ? Number(publishDetails.estimatedFare)
        : undefined,

      vehicleType: publishDetails.vehicleType
    })

    setStatus({
      loading: false,
      message: result.message || 'Your journey has been published!',
      error: false
    })
        await loadMyPublishedJourneys()

   } catch (err) {
    setStatus({
      loading: false,
      message: err.message || 'Unable to publish your journey.',
      error: true
    })
  }
}

// BOOK A SLOT
async function handleBookSlot(journey) {
  if (!authUser) {
    setShowAuth(true)
    setStatus({
      loading: false,
      message: 'Please log in before booking a slot.',
      error: true
    })
    return
  }

  if (journey.user_id === authUser.id) {
    setStatus({
      loading: false,
      message: 'You cannot book your own journey.',
      error: true
    })
    return
  }

  if (sentBookingIds.includes(journey.id)) {
    return
  }

  setBookingSubmittingId(journey.id)

  try {
    const { error } = await supabase
      .from('bookings')
      .insert({
        journey_id: journey.id,
        passenger_id: authUser.id,
        seats_requested: 1
      })

    if (error) {
      if (error.code === '23505') {
        setSentBookingIds(prev => [...prev, journey.id])
        await loadPassengerRequests()

       setBookingMessages(prev => ({
  ...prev,
  [journey.id]: {
    message: 'You have already requested this journey.',
    error: false
  }
}))
        return
      }

      throw error
    }

    setSentBookingIds(prev => [...prev, journey.id])

    setBookingMessages(prev => ({
  ...prev,
  [journey.id]: {
    message: 'Booking request sent! Waiting for publisher approval.',
    error: false
  }
}))

  } catch (err) {
    console.error('Booking error:', err)
setBookingMessages(prev => ({
  ...prev,
  [journey.id]: {
    message: err.message || 'Unable to send booking request.',
    error: true
  }
}))
  } finally {
    setBookingSubmittingId(null)
  }
}
// LOAD PUBLISHER BOOKING REQUESTS
async function loadBookingRequests() {
  if (!authUser) return

  setBookingLoading(true)

  try {
    const { data, error } = await supabase.rpc(
      'get_publisher_booking_requests'
    )

    if (error) throw error

    setBookingRequests(data || [])

  } catch (err) {
    console.error('Booking requests error:', err)
  } finally {
    setBookingLoading(false)
  }
}

// LOAD MY PUBLISHED JOURNEYS
async function loadMyPublishedJourneys() {
  if (!authUser) return

  setPublishedJourneysLoading(true)

  try {
    const { data, error } = await supabase
      .from('journeys')
      .select('*')
      .eq('user_id', authUser.id)
      .order('created_at', { ascending: false })

    if (error) throw error

    setMyPublishedJourneys(data || [])
  } catch (err) {
    console.error('My published journeys error:', err)
  } finally {
    setPublishedJourneysLoading(false)
  }
}

// LOAD NOTIFICATIONS
async function loadNotifications() {
  // Existing code remains unchanged
}
// LOAD PUBLISHER NOTIFICATIONS
async function loadNotifications() {
  if (!authUser) return

  setNotificationLoading(true)

  try {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('recipient_id', authUser.id)
      .order('created_at', { ascending: false })
      .limit(20)

    if (error) throw error

    setNotifications(data || [])
  } catch (err) {
    console.error('Notifications loading error:', err)
  } finally {
    setNotificationLoading(false)
  }
}

// LOAD PASSENGER BOOKING REQUESTS
async function loadPassengerRequests() {
  if (!authUser) return

  setPassengerBookingLoading(true)

  try {
    const { data, error } = await supabase.rpc(
      'get_passenger_booking_requests'
    )

    if (error) throw error

    setPassengerRequests(data || [])
    const { data: ratings, error: ratingsError } = await supabase
  .from('ride_ratings')
  .select('booking_id, rating, review')
  .eq('reviewer_id', authUser.id)

if (ratingsError) throw ratingsError

setSavedRatings(ratings || [])

  } catch (err) {
    console.error('Passenger booking requests error:', err)
  } finally {
    setPassengerBookingLoading(false)
  }
}
async function handleSubmitRating(ride) {
  const selectedRating = rideRatings[ride.booking_id]?.rating
  const reviewText = rideRatings[ride.booking_id]?.review || ''

  if (!selectedRating || selectedRating < 1 || selectedRating > 5) {
    alert('Please select a rating from 1 to 5 stars.')
    return
  }

  if (!ride.publisher_id) {
    alert('Publisher information is unavailable.')
    return
  }

  setRatingSubmittingId(ride.booking_id)

  try {
    const { data, error } = await supabase
      .from('ride_ratings')
      .insert({
        booking_id: ride.booking_id,
        journey_id: ride.journey_id,
        reviewer_id: authUser.id,
        reviewee_id: ride.publisher_id,
        rating: Number(selectedRating),
        review: reviewText.trim() || null
      })
      .select()
      .single()

    if (error) throw error

    setSavedRatings(prev => [...prev, data])

    alert('Thank you! Your ride rating has been submitted.')

  } catch (error) {
    console.error('Rating submission error:', error)
    alert(error.message || 'Unable to submit your rating.')
  } finally {
    setRatingSubmittingId(null)
  }
}

// AUTOMATICALLY LOAD BOOKING REQUESTS AND PUBLISHED JOURNEYS
useEffect(() => {
  if (authUser) {
    loadBookingRequests()
    loadPassengerRequests()
    loadMyPublishedJourneys()
  } else {
    setBookingRequests([])
    setPassengerRequests([])
    setMyPublishedJourneys([])
    setNotifications([])
  }
}, [authUser])
// REALTIME PUBLISHER NOTIFICATIONS
useEffect(() => {
  if (!authUser) {
    setNotifications([])
    return
  }

  loadNotifications()

  const channel = supabase
    .channel(`notifications-${authUser.id}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `recipient_id=eq.${authUser.id}`
      },
      (payload) => {
        setNotifications(prev => [
          payload.new,
          ...prev.filter(item => item.id !== payload.new.id)
        ].slice(0, 20))

        loadBookingRequests()
      }
    )
    .subscribe()

  return () => {
    supabase.removeChannel(channel)
  }
}, [authUser])
// ACCEPT OR DECLINE A BOOKING
async function handleBookingResponse(bookingId, decision) {
  try {
    const { error } = await supabase.rpc('respond_to_booking', {
      p_booking_id: bookingId,
      p_decision: decision
    })

    if (error) throw error

    setStatus({
      loading: false,
      message: decision === 'accepted'
        ? 'Booking accepted successfully!'
        : 'Booking request declined.',
      error: false
    })

    await loadBookingRequests()

  } catch (err) {
    setStatus({
      loading: false,
      message: err.message || 'Unable to update booking.',
      error: true
    })
  }
}
// CANCEL PASSENGER BOOKING
async function handleCancelBooking(bookingId) {
  const confirmed = window.confirm(
    'Are you sure you want to cancel this booking?'
  )

  if (!confirmed) return

  try {
    const { error } = await supabase.rpc('cancel_booking', {
      p_booking_id: bookingId
    })

    if (error) throw error

    alert('Your booking has been cancelled successfully.')

    await Promise.all([
      loadPassengerRequests(),
      loadBookingRequests()
    ])

  } catch (err) {
    console.error('Booking cancellation error:', err)
    alert(err.message || 'Unable to cancel booking.')
  }
}
// PUBLISHER CANCEL INDIVIDUAL BOOKING
async function handlePublisherCancelBooking(bookingId) {
  const confirmed = window.confirm(
    'Are you sure you want to cancel this passenger booking?'
  )

  if (!confirmed) return

  try {
    const { error } = await supabase.rpc('publisher_cancel_booking', {
      p_booking_id: bookingId
    })

    if (error) throw error

    alert('Passenger booking cancelled successfully.')

    await Promise.all([
      loadBookingRequests(),
      loadPassengerRequests(),
      loadMyPublishedJourneys()
    ])

  } catch (err) {
    console.error('Publisher cancellation error:', err)
    alert(err.message || 'Unable to cancel passenger booking.')
  }
}
// OPEN CANCEL ENTIRE TRIP CONFIRMATION
function handleCancelEntireTripClick(journey) {
  setTripToCancel(journey)
}

// CONFIRM AND CANCEL ENTIRE TRIP
async function handleConfirmCancelEntireTrip() {
  if (!tripToCancel || cancellingTrip) return

  setCancellingTrip(true)

  try {
    const { error } = await supabase.rpc('cancel_entire_trip', {
      p_journey_id: tripToCancel.id
    })

    if (error) throw error

    alert('Your trip has been cancelled successfully.')

    setTripToCancel(null)

    await Promise.all([
      loadMyPublishedJourneys(),
      loadBookingRequests(),
      loadPassengerRequests()
    ])

  } catch (err) {
    console.error('Entire trip cancellation error:', err)
    alert(err.message || 'Unable to cancel the trip.')
  } finally {
    setCancellingTrip(false)
  }
}
  const nav = (
    
    <>
      <a href="#home" onClick={() => setMobileOpen(false)}>Home</a>
      <a href="#how" onClick={() => setMobileOpen(false)}>How it works</a>
      <a href="#find" onClick={() => setMobileOpen(false)}>Find a ride</a>
      <Link to="/about" onClick={() => setMobileOpen(false)}>About</Link>
    </>
  )

  if (location.pathname === '/about') {
    return <About />
  }

  if (location.pathname === '/safety') {
    return <Safety />
  }
if (location.pathname === '/privacy') {
  return <Privacy />
}

if (location.pathname === '/terms') {
  return <Terms />
}
if (location.pathname === '/faqs') {
  return <FAQs />
}
  return (
    <div>

      {/* HEADER */}
      <header className="header">
        <div className="nav-wrap">

          <a className="brand" href="#home" aria-label="RouteMatee home">
            <span className="brand-mark">
              <img
                className="brand-icon-image"
               src="/routematee-logo.png"
                alt=""
              />
            </span>
            <span>
              Route<span className="brand-light">Matee</span>
              <small>TRAVEL TOGETHER</small>
            </span>
          </a>

          <nav className="desktop-nav">
            {nav}
          </nav>

          {/* LOGIN AND SIGNUP BUTTONS */}
          <div className="nav-actions">

           {authUser ? (
  <>
    <span className="welcome-user">
      Hello, {authUser.user_metadata?.full_name || authUser.email?.split('@')[0]} &#128075;
    </span>

 <button
  className="profile-avatar"
  onClick={() => setShowProfileMenu(!showProfileMenu)}
  title="My Profile"
>
  {(
    authUser.user_metadata?.avatar_url ||
    authUser.user_metadata?.picture
  ) ? (
    <img
      src={
        authUser.user_metadata?.avatar_url ||
        authUser.user_metadata?.picture
      }
      alt="Profile"
    />
  ) : (
    (authUser.user_metadata?.full_name ||
      authUser.email ||
      'U').charAt(0).toUpperCase()
  )}
</button>
{showProfileMenu && (
  <div className="profile-dropdown">

    <h3>
      {authUser.user_metadata?.full_name || 'RouteMatee User'}
    </h3>

    <p>{authUser.email}</p>

    <hr />

    <button
      type="button"
      className="btn"
      onClick={() => {
        setShowProfileMenu(false)
        setShowMyProfile(true)
      }}
    >
      My Profile
    </button>

    <button
      type="button"
      className="btn"
      onClick={() => {
        setShowProfileMenu(false)
        setShowManageAccount(true)
      }}
    >
      Manage Account
    </button>
<button
  type="button"
  className="btn"
  onClick={() => {
    setShowProfileMenu(false)
    setShowNotifications(true)
  }}
>
  Notifications
  {notifications.filter(n => !n.is_read).length > 0 && (
    <span className="journey-badge">
      {notifications.filter(n => !n.is_read).length}
    </span>
  )}
</button>
    <button
      type="button"
      className="btn"
      onClick={() => {
        setShowProfileMenu(false)
        setShowPreviousRides(true)
      }}
    >
      Previous Rides
    </button>
    <button
  type="button"
  className="btn"
  onClick={() => {
    setShowProfileMenu(false)
    setShowPublishedJourneys(true)
  }}
>
  Published Journeys
</button>
<button
  type="button"
  className="btn"
  onClick={async () => {
    setShowProfileMenu(false)

    const shareData = {
      title: 'Join RouteMatee',
      text: 'Hey! Check out RouteMatee. Find people travelling on your route, share a cab, and split the fare. Same Route. Same Ride. Half the Fare!',
      url: 'https://route-matee.vercel.app/'
    }

    try {
      if (navigator.share) {
        await navigator.share(shareData)
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(
          `${shareData.text}\n${shareData.url}`
        )
        alert('Referral message and link copied successfully!')
      } else {
        window.prompt('Copy your RouteMatee referral link:', shareData.url)
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        alert('Unable to share. Please try again.')
      }
    }
  }}
>
  Refer Friends
</button>
<Link
  to="/faqs"
  className="btn"
  onClick={() => setShowProfileMenu(false)}
>
  Help
</Link>

<button
  type="button"
  className="logout-option"
  onClick={() => {
    setShowLogoutConfirm(true)
    setShowProfileMenu(false)
  }}
>
  Logout
</button>
  </div>
)}
  </>
) : (
  <>
    <button
      className="login"
      onClick={() => setShowAuth(true)}
    >
      Log in
    </button>

    <button
      className="btn btn-small"
      onClick={() => setShowAuth(true)}
    >
      Sign up <ArrowUpRight size={15} />
    </button>
  </>
)}

          </div>

          <button
            className="menu-btn"
            aria-label="Toggle menu"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X /> : <Menu />}
          </button>

        </div>

       {mobileOpen && (
  <nav className="mobile-nav">
<div style={{fontSize: '12px', color: 'red'}}>
  Auth status: {authUser ? 'LOGGED IN' : 'LOGGED OUT'}
</div>
    <a href="#home" onClick={() => setMobileOpen(false)}>
      Home
    </a>

    <a href="#how" onClick={() => setMobileOpen(false)}>
      How it works
    </a>

    <a href="#find" onClick={() => setMobileOpen(false)}>
      Find a ride
    </a>

    <Link to="/about" onClick={() => setMobileOpen(false)}>
      About
    </Link>

    {authUser ? (
     <button
  type="button"
  onClick={() => {
    setShowLogoutConfirm(true)
    setMobileOpen(false)
    setMobileProfileOpen(false)
  }}
>
  Logout
</button>
    ) : (
      <button
        type="button"
        onClick={() => {
          setShowAuth(true)
          setMobileOpen(false)
        }}
      >
        Log in / Sign up
      </button>
    )}

  </nav>
)}

      </header>

      {/* MAIN CONTENT */}
      <main>

        {/* HERO SECTION */}
        <section className="hero section" id="home">

          <div className="hero-copy">

            <div className="eyebrow">
              <span className="pulse"></span>
              A smarter way to share your journey
            </div>

         <h1 className="hero-title-two-lines">
  Your destination,
  <br />
  <em>someone else's too.</em>
</h1>

            <p className="hero-sub">
              Find people travelling your way, share a cab and split the cost.
              Travel smarter, together.
            </p>

            <div className="hero-buttons">
              <a className="btn" href="#find">
                Find travel partners <ArrowRight size={17} />
              </a>

              <a className="text-link" href="#how">
                See how it works <ArrowUpRight size={16} />
              </a>
            </div>

            <div className="hero-note">
              <ShieldCheck size={17} />
              Connect first. Decide together. Travel on your terms.
            </div>

          </div>

          <div className="hero-art" aria-label="Illustration of two routes meeting on a map">

            <div className="art-top">
              <span>
                <span className="live-dot"></span>
                YOUR ROUTE, CONNECTED
              </span>
            </div>

            <div className="map-art">
              {locationCoordinates.pickup && locationCoordinates.destination ? (
  <RoutePreviewMap
    pickup={locationCoordinates.pickup}
    destination={locationCoordinates.destination}
  />
) : (
  <>
    <div className="map-grid"></div>

              <svg viewBox="0 0 520 340" role="img" aria-label="Illustrative route map with two paths meeting">

                <path d="M-10 270 C100 245 90 120 200 150 S330 260 530 55" fill="none" stroke="#dce6dd" strokeWidth="25" strokeLinecap="round" />

                <path d="M-10 270 C100 245 90 120 200 150 S330 260 530 55" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="7 10" />

                <path d="M55 300 C145 245 155 205 250 185 S370 145 450 5" fill="none" stroke="#b7e36a" strokeWidth="5" strokeLinecap="round" strokeDasharray="2 10" />

                <path d="M55 300 C145 245 155 205 250 185 S370 145 450 5" fill="none" stroke="#123d2a" strokeWidth="3" strokeLinecap="round" />

                <circle cx="55" cy="300" r="10" fill="#123d2a" stroke="#fff" strokeWidth="4" />

                <circle cx="450" cy="5" r="10" fill="#b7e36a" stroke="#123d2a" strokeWidth="4" />

                <circle cx="250" cy="185" r="18" fill="#fff" stroke="#b7e36a" strokeWidth="5" />

                <path d="M244 185h12m-6-6v12" stroke="#123d2a" strokeWidth="2" />

              </svg>

              <div className="map-label label-start">
                <span className="pin-dot"></span>
                <b>Pickup point</b>
                <small>Your starting place</small>
              </div>

              <div className="map-label label-end">
                <span className="pin-dot lime"></span>
                <b>Shared direction</b>
                <small>Routes come together</small>
              </div>

           <div className="map-chip">
  <span>One journey. Shared costs.</span>
</div>

  </>
)}
</div>

            <div className="art-bottom">
              <span>
                <b>RouteMatee</b>
                <small>Illustrative route preview</small>
              </span>

          
            </div>

          </div>

        </section>

        {/* SEARCH SECTION */}
        <section className="search-section" id="find">

          <div className="search-heading">

            <div>
              <div className="eyebrow">START YOUR JOURNEY</div>
              <h2>Where are you headed?</h2>
              <p>
                Tell us a little about your trip. We'll help you find people going your way.
              </p>
            </div>

            <span className="search-badge">
              <Leaf size={15} />
              Share the ride, not your privacy
            </span>

          </div>

          <div className="ride-selection">

  <div className="journey-mode-switch">
  <button
    type="button"
    className={formMode === 'search' ? 'active' : ''}
    onClick={() => {
      setFormMode('search')
      setStatus({ loading: false, message: '', error: false })
    }}
  >
    Find a Ride
  </button>

  <button
    type="button"
    className={formMode === 'publish' ? 'active' : ''}
    onClick={() => {
      setFormMode('publish')
      setStatus({ loading: false, message: '', error: false })
    }}
  >
    Offer a Ride
  </button>
</div>
<div className="journey-type-options">
            {journeyTypes.map(item => {
              const Icon = item.icon

              return (
                <button
  type="button"
  key={item.id}
  className={`journey-card ${type === item.id ? 'selected' : ''}`}
  onClick={() => handleJourneyTypeSelect(item.id)}
  aria-pressed={type === item.id}
>
                  <span className="journey-icon">
                    <Icon size={21} />
                  </span>

                  <span className="journey-text">
                    <b>{item.title}</b>
                    <small>{item.desc}</small>
                  </span>

                  <span className="journey-tag">
                    {item.tag}
                  </span>
                </button>
              )
                              })}
            </div>

          </div>

                   <form
            className={`search-form ${formMode === 'publish' ? 'publish-form' : ''}`}
            onSubmit={formMode === 'publish' ? handlePublishJourney : submit}
          >

            <label className="field">
              <span>FROM</span>
              <div>
                <MapPin size={18} />
                <input
  value={form.pickup}
  onClick={() => openLocationPicker('pickup')}
  placeholder="Choose pickup location"
  readOnly
  required
/>
              </div>
            </label>

            <span className="swap-line">
              <ArrowRight size={18} />
            </span>

            <label className="field">
              <span>TO</span>
              <div>
                <Navigation size={18} />
                <input
  value={form.destination}
  onClick={() => openLocationPicker('destination')}
  placeholder="Choose destination"
  readOnly
  required
/>
              </div>
            </label>

            <label className="field">
              <span>DATE</span>
              <div>
                <CalendarDays size={18} />
                <input
  ref={dateInputRef}
  type="date"
  value={form.date}
  onChange={update('date')}
  min={new Date().toISOString().slice(0, 10)}
  required
/>
              </div>
            </label>

            <label className="field">
              <span>TIME</span>
              <div>
                <Clock3 size={18} />
                <input
                  type="time"
                  value={form.time}
                  onChange={update('time')}
                  required
                />
              </div>
            </label>

            <label className="field passengers">
              <span>{formMode === 'publish' ? 'AVAILABLE SEATS' : 'PASSENGERS'}</span>
              <div>
                <Users size={18} />

                <select
  value={
    formMode === 'publish'
      ? publishDetails.availableSeats
      : form.passengers
  }
  onChange={e => {
    if (formMode === 'publish') {
      setPublishDetails(prev => ({
        ...prev,
        availableSeats: e.target.value
      }))
    } else {
      update('passengers')(e)
    }
  }}
>
  <option value="1">1 seat</option>
  <option value="2">2 seats</option>
  <option value="3">3 seats</option>
  <option value="4">4 seats</option>
</select>

                <ChevronDown className="select-chevron" size={15} />
              </div>
            </label>
{formMode === 'publish' && (
  <>
    <label className="field">
      <span>VEHICLE TYPE</span>
      <div>
        <CarFront size={18} />
        <select
          value={publishDetails.vehicleType}
          onChange={e =>
            setPublishDetails(prev => ({
              ...prev,
              vehicleType: e.target.value
            }))
          }
        >
          <option value="car">Car</option>
          <option value="sedan">Sedan</option>
          <option value="suv">SUV</option>
        </select>
      </div>
    </label>

    <label className="field">
      <span>ESTIMATED FARE (&#8377;)</span>
      <div>
        <Wallet size={18} />
        <input
          type="number"
          min="1"
          max="100000"
          placeholder="Optional"
          value={publishDetails.estimatedFare}
          onChange={e =>
            setPublishDetails(prev => ({
              ...prev,
              estimatedFare: e.target.value
            }))
          }
        />
      </div>
    </label>
  </>
)}
            <button
  type="submit"
  className="btn search-submit"
  disabled={status.loading}
>
             {status.loading
  ? 'Please wait...'
  : formMode === 'publish'
    ? 'Publish Journey'
    : 'Find travel partners'}
    
              <ArrowRight size={17} />
            </button>

          </form>

          {status.message && (
            <div
              className={`form-message ${status.error ? 'error' : ''}`}
              role="status"
            >
              {status.error ? '!' : <CheckCircle2 size={17} />}
              {status.message}
            </div>
          )}
{/* MATCHING JOURNEYS */}
{matchingJourneys.length > 0 && (
  <div className="matching-journeys">
    <h2>Matching Journeys</h2>
    <p>Travellers going along a similar route.</p>

    <div className="published-journey-results">
      {matchingJourneys.map((journey) => (
        <div className="published-journey-card" key={journey.id}>
<div className="journey-card-header">
  <span className="journey-badge">Available Ride</span>
</div>

          <div className="journey-route">
            <div>
              <small>FROM</small>
              <h3>{journey.pickup_location}</h3>
            </div>

            <ArrowRight size={22} />

            <div>
              <small>TO</small>
              <h3>{journey.drop_location}</h3>
            </div>
          </div>

          <div className="journey-details">
            <span>
              <CalendarDays size={16} />
              {journey.departure_date}
            </span>

            <span>
              <Clock3 size={16} />
              {journey.departure_time?.slice(0, 5)}
            </span>

            <span>
              <Users size={16} />
              {journey.available_seats} seats
            </span>

            <span>
              <CarFront size={16} />
              {journey.vehicle_type || 'Car'}
            </span>
          </div>

          <div className="journey-card-footer">
           <span>
  {journey.estimated_fare != null && journey.estimated_fare !== ''
    ? `Estimated fare: ₹ ${Number(journey.estimated_fare).toLocaleString('en-IN')}`
    : 'Fare to be discussed'}
</span>

            <span className="journey-distance">
              {journey.pickup_distance_km != null
                ? `${Number(journey.pickup_distance_km).toFixed(1)} km from pickup`
                : ''}
            </span>
          </div>
       {/* TRAVELLER PROFILE */}
<div className="traveller-profile">
  <h4>TRAVELLER DETAILS</h4>

 <div className="traveller-info">
  <p>
    <strong>Name:</strong> {journey.traveller_name || 'Traveller'}
    {journey.traveller_gender && (
      <span className="traveller-gender">
        &nbsp;&nbsp;&nbsp;<strong>Gender:</strong> {journey.traveller_gender}
      </span>
    )}
  </p>
</div>
</div>

{/* BOOK SLOT BUTTON */}
<button
  type="button"
  className="book-slot-btn"
  onClick={() => handleBookSlot(journey)}
  disabled={
    sentBookingIds.includes(journey.id) ||
    bookingSubmittingId === journey.id
  }
>
  {bookingSubmittingId === journey.id
    ? 'Sending...'
    : sentBookingIds.includes(journey.id)
      ? 'Request Sent'
      : 'Book Slot'}
</button>
{bookingMessages[journey.id] && (
  <div
    className={`form-message ${
      bookingMessages[journey.id].error ? 'error' : ''
    }`}
    role="status"
  >
    {bookingMessages[journey.id].message}
  </div>
)}

        </div>
      ))}
    </div>
  </div>
)}
{/* PASSENGER BOOKING DASHBOARD */}
{authUser && passengerRequests.length > 0 && (
  <div className="matching-journeys">

    <h2>My Travel Requests</h2>
    <p>Track the rides you have requested.</p>

    {/* SENT REQUESTS */}
    <div className="booking-section">
      <h3>&#128337; Sent Requests</h3>

      {passengerBookingLoading ? (
        <p>Loading requests...</p>
      ) : passengerRequests.filter(
        b => b.booking_status === 'pending' && isVisibleOnHome(b)
      ).length === 0 ? (
        <p>No pending requests.</p>
      ) : (
        passengerRequests
          .filter(b => b.booking_status === 'pending' && isVisibleOnHome(b))
          .map(booking => (
            <div className="published-journey-card" key={booking.booking_id}>
              <h3>Waiting for approval</h3>
              <p>From: {booking.pickup_location}</p>
              <p>To: {booking.drop_location}</p>
              <p>Date: {booking.departure_date}</p>
              <p>Publisher: {booking.publisher_name}</p>
<p>Gender: {booking.publisher_gender || 'Not provided'}</p>
              <p>Status: Pending</p>
              <button
  type="button"
  className="cancel-booking-btn"
  onClick={() => handleCancelBooking(booking.booking_id)}
>
  Cancel Request
</button>
            </div>
          ))
      )}
    </div>
{/* RECENTLY ACCEPTED REQUESTS */}
<div className="booking-section">
  <h3>Recently Accepted</h3>

  {passengerRequests.filter(
    b => b.booking_status === 'accepted' && isVisibleOnHome(b)
  ).length === 0 ? (
    <p>No recently accepted rides.</p>
  ) : (
    passengerRequests
      .filter(
        b => b.booking_status === 'accepted' && isVisibleOnHome(b)
      )
      .map(booking => (
        <div
          className="published-journey-card"
          key={booking.booking_id}
        >
          <h3>Request Accepted</h3>
          <p>From: {booking.pickup_location}</p>
          <p>To: {booking.drop_location}</p>
          <p>Date: {booking.departure_date}</p>
          <p>Time: {booking.departure_time}</p>
          <p>Status: Accepted</p>
          <button
  type="button"
  className="cancel-booking-btn"
  onClick={() => handleCancelBooking(booking.booking_id)}
>
  Cancel Booking
</button>
         <p>Publisher: {booking.publisher_name}</p>
<p>Gender: {booking.publisher_gender || 'Not provided'}</p>
<p>Phone: {booking.publisher_phone}</p>
<p>Email: {booking.publisher_email}</p>
        </div>
      ))
  )}
</div>{/* REJECTED REQUESTS */}
    <div className="booking-section">
      <h3>&#10060; Rejected Requests</h3>

      {passengerRequests.filter(
        b => b.booking_status === 'rejected' && isVisibleOnHome(b)
      ).length === 0 ? (
        <p>No rejected requests.</p>
      ) : (
        passengerRequests
          .filter(b => b.booking_status === 'rejected' && isVisibleOnHome(b))
          .map(booking => (
            <div className="published-journey-card" key={booking.booking_id}>
              <h3>Request Rejected</h3>
              <p>From: {booking.pickup_location}</p>
              <p>To: {booking.drop_location}</p>
              <p>Date: {booking.departure_date}</p>
              <p>Status: Rejected</p>
            </div>
          ))
      )}
    </div>
{/* CANCELLED REQUESTS */}
<div className="booking-section">
  <h3>Cancelled Requests</h3>

  {passengerRequests.filter(
    b => b.booking_status === 'cancelled' && isVisibleOnHome(b)
  ).length === 0 ? (
    <p>No cancelled requests.</p>
  ) : (
    passengerRequests
      .filter(
        b => b.booking_status === 'cancelled' && isVisibleOnHome(b)
      )
      .map(booking => (
        <div className="published-journey-card" key={booking.booking_id}>
          <h3>Booking Cancelled</h3>
          <p>From: {booking.pickup_location}</p>
          <p>To: {booking.drop_location}</p>
          <p>Date: {booking.departure_date}</p>
          <p>Status: Cancelled</p>
        </div>
      ))
  )}
</div>
{/* TRIP CANCELLED REQUESTS */}
<div className="booking-section">
  <h3>Trip Cancelled</h3>

  {passengerRequests.filter(
    b => b.booking_status === 'trip_cancelled' && isVisibleOnHome(b)
  ).length === 0 ? (
    <p>No trip cancellations.</p>
  ) : (
    passengerRequests
      .filter(
        b => b.booking_status === 'trip_cancelled' && isVisibleOnHome(b)
      )
      .map(booking => (
        <div className="published-journey-card" key={booking.booking_id}>
          <h3>Trip Cancelled by Publisher</h3>
          <p>From: {booking.pickup_location}</p>
          <p>To: {booking.drop_location}</p>
          <p>Date: {booking.departure_date}</p>
          <p>Status: Trip Cancelled</p>
        </div>
      ))
  )}
</div>
    <button
      type="button"
      onClick={loadPassengerRequests}
    >
      Refresh My Requests
    </button>

  </div>
)}
{/* USER B - PUBLISHER BOOKING DASHBOARD */}
{authUser && (
  <div className="matching-journeys">


    {/* PENDING BOOKING REQUESTS */}
    {bookingRequests.some(
      b => b.booking_status === 'pending' && isVisibleOnHome(b)
    ) && (
      <div>
        <h2>Incoming Booking Requests</h2>
        <p>Passengers requesting to join your rides.</p>

        {bookingRequests
          .filter(b => b.booking_status === 'pending' && isVisibleOnHome(b))
          .map(booking => (
            <div
              className="published-journey-card"
              key={booking.booking_id}
            >
              <span className="journey-badge">PENDING</span>

              <h3>{booking.passenger_name || 'Passenger'}</h3>

<p>
  <strong>Gender:</strong> {booking.passenger_gender || 'Not provided'}
</p>

              <p>From: {booking.pickup_location}</p>
              <p>To: {booking.drop_location}</p>
              <p>Date: {booking.departure_date}</p>
              <p>Time: {booking.departure_time}</p>
              <p>Seats: {booking.seats_requested}</p>

              <div className="booking-actions">
                <button
                  type="button"
                  onClick={() =>
                    handleBookingResponse(
                      booking.booking_id,
                      'accepted'
                    )
                  }
                >
                  Accept
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleBookingResponse(
                      booking.booking_id,
                      'rejected'
                    )
                  }
                >
                  Reject
                </button>
                <button
  type="button"
  className="cancel-booking-btn"
  onClick={() => handlePublisherCancelBooking(booking.booking_id)}
>
  Cancel Booking
</button>
              </div>
            </div>
          ))}
      </div>
    )}
{/* ACCEPTED BOOKINGS */}
{bookingRequests.some(
  b => b.booking_status === 'accepted' && isVisibleOnHome(b)
) && (
  <div className="booking-section">
    <h2>Accepted Bookings</h2>
    <p>Passengers confirmed for your rides.</p>

    {bookingRequests
      .filter(
        b => b.booking_status === 'accepted' && isVisibleOnHome(b)
      )
      .map(booking => (
        <div
          className="published-journey-card"
          key={booking.booking_id}
        >
          <span className="journey-badge">ACCEPTED</span>

         <h3>{booking.passenger_name || 'Passenger'}</h3>

<p>
  <strong>Gender:</strong> {booking.passenger_gender || 'Not provided'}
</p>

<p>
  <strong>Phone:</strong> {booking.passenger_phone || 'Not provided'}
</p>

<p>
  <strong>Email:</strong> {booking.passenger_email || 'Not provided'}
</p>

          <p>From: {booking.pickup_location}</p>
          <p>To: {booking.drop_location}</p>
          <p>Date: {booking.departure_date}</p>
          <p>Time: {booking.departure_time}</p>
          <p>Seats: {booking.seats_requested}</p>

          <button
            type="button"
            className="cancel-booking-btn"
            onClick={() =>
              handlePublisherCancelBooking(booking.booking_id)
            }
          >
            Cancel Booking
          </button>
        </div>
      ))}
  </div>
)}
    {/* CANCELLED BOOKINGS */}
    {bookingRequests.some(
      b => b.booking_status === 'cancelled' && isVisibleOnHome(b)
    ) && (
      <div className="cancelled-bookings">

        <h2>Cancelled Bookings</h2>
        <p>Passengers who cancelled their bookings.</p>

        {bookingRequests
          .filter(b => b.booking_status === 'cancelled' && isVisibleOnHome(b))
          .map(booking => (
            <div
              className="published-journey-card"
              key={booking.booking_id}
            >
              <span className="journey-badge">
                CANCELLED
              </span>

              <h3>{booking.passenger_name}</h3>

              <p>From: {booking.pickup_location}</p>
              <p>To: {booking.drop_location}</p>
              <p>Date: {booking.departure_date}</p>
              <p>Time: {booking.departure_time}</p>
              <p>Seats: {booking.seats_requested}</p>
            </div>
          ))}
      </div>
    )}
{/* TRIP CANCELLED BOOKINGS */}
{bookingRequests.some(
  b => b.booking_status === 'trip_cancelled' && isVisibleOnHome(b)
) && (
  <div className="cancelled-bookings">
    <h2>Trips Cancelled</h2>
    <p>Bookings affected by a cancelled trip.</p>

    {bookingRequests
      .filter(
        b => b.booking_status === 'trip_cancelled' && isVisibleOnHome(b)
      )
      .map(booking => (
        <div
          className="published-journey-card"
          key={booking.booking_id}
        >
          <span className="journey-badge">TRIP CANCELLED</span>

          <h3>{booking.passenger_name}</h3>

          <p>From: {booking.pickup_location}</p>
          <p>To: {booking.drop_location}</p>
          <p>Date: {booking.departure_date}</p>
          <p>Time: {booking.departure_time}</p>
          <p>Seats: {booking.seats_requested}</p>
        </div>
      ))}
  </div>
)}

  </div>
)}
    </section>

  
        {/* HOW IT WORKS */}
        <section className="how-section section" id="how">

          <div className="section-heading">
            <div className="eyebrow">SIMPLE BY DESIGN</div>
            <h2>Six steps. One shared journey.</h2>
            <p>You stay in control at every step. Nothing is booked automatically.</p>
          </div>

          <div className="steps-grid">

            {steps.map(([n, t, d]) => (
              <article className="step" key={n}>
                <span className="step-number">{n}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </article>
            ))}

          </div>

        </section>

        {/* FEATURES */}
        <section className="features-section">

          <div className="section section-inner">

            <div className="section-heading left">
              <div className="eyebrow">THE ROUTEMATEE DIFFERENCE</div>
              <h2>More than sharing a cab.</h2>
              <p>
                Thoughtful tools to make finding a compatible travel partner simpler.
              </p>
            </div>

            <div className="feature-grid">

              {features.map(({ icon: Icon, title, desc }) => (
                <article className="feature" key={title}>
                  <span className="feature-icon">
                    <Icon size={22} />
                  </span>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </article>
              ))}

            </div>

          </div>

        </section>

        {/* SAFETY SECTION */}
        <section className="safety-section section" id="about">

          <div className="safety-card">

            <div className="safety-copy">
              <div className="eyebrow light">TRUST COMES FIRST</div>

              <h2>Good journeys start with feeling safe.</h2>

              <p>
                We're building RouteMatee around informed choices,
                clear communication and mutual consent.
              </p>

              <Link className="btn btn-lime" to="/safety">
                Explore safety principles <ArrowRight size={17} />
              </Link>
            </div>

            <div className="safety-list" id="safety">

              <div>
                <ShieldCheck />
                <span>
                  <b>Mobile and email verification</b>
                  <small>Confirm control of contact details.</small>
                </span>
              </div>

              <div>
                <Users />
                <span>
                  <b>Ratings and reporting</b>
                  <small>Tools to share feedback and flag concerns.</small>
                </span>
              </div>

              <div>
                <MessageCircle />
                <span>
                  <b>Mutual consent</b>
                  <small>Connect only when both sides agree.</small>
                </span>
              </div>

              <div>
                <CheckCircle2 />
                <span>
                  <b>Emergency guidance</b>
                  <small>Clear access to local emergency resources.</small>
                </span>
              </div>

            </div>

          </div>

        </section>

        {/* CALL TO ACTION */}
        <section className="cta-section section" id="signup">

          <div>
            <div className="eyebrow">YOUR NEXT JOURNEY STARTS HERE</div>
            <h2>Same route. Better together.</h2>
            <p>
              Create your RouteMatee account and make your next journey a shared one.
            </p>
          </div>

          <button
            className="book-slot-btn"
            onClick={() => setShowAuth(true)}
          >
            Get started <ArrowUpRight size={17} />
          </button>

                </section>

      </main>

      {/* FOOTER */}
      <footer className="footer">

        <div className="footer-main">

          <a className="brand brand-footer" href="#home" aria-label="RouteMatee home">
            <span className="brand-mark">
              <img
                className="brand-icon-image"
               src="/routematee-footer-logo.png"
                alt=""
              />
            </span>

            <span>
              Route<span className="brand-light">Matee</span>
              <small>TRAVEL TOGETHER</small>
            </span>
          </a>

          <p>
            An independent passenger-matching platform.
            You connect with fellow travellers and arrange transport independently.
          </p>

          <div className="footer-links">

            <div>
              <b>Explore</b>
              <a href="#home">Home</a>
              <a href="#how">How it works</a>
              <a href="#find">Find a ride</a>
            </div>

            <div>
              <b>RouteMatee</b>
              <Link to="/about">About us</Link>
              <a href="mailto:hello@routematee.in">Contact</a>
              <Link to="/safety">Safety guidelines</Link>
            </div>
<div>
  <b>Information</b>
  <Link to="/privacy">Privacy policy</Link>
  <Link to="/terms">Terms & conditions</Link>
 <Link to="/faqs">FAQs</Link>
</div>

          </div>

        </div>

        <div className="footer-bottom">
          <span>
            ? {new Date().getFullYear()} RouteMatee. All rights reserved.
          </span>

          <span>
            Made for journeys across India <span className="india-dot">&bull;</span>
          </span>
        </div>

      </footer>

      {/* LOGIN AND SIGNUP POPUP */}
      {showAuth && (
        <Auth onClose={() => setShowAuth(false)} />
      )}
      {showProfileCompletion && (
  <div className="auth-overlay">
    <div className="auth-box">

      <h2>Complete Your Profile</h2>

      <p>Please provide your details to continue using RouteMatee.</p>

      <form onSubmit={handleProfileCompletion}>

        <input
          type="text"
          placeholder="Full Name"
          value={profileName}
          onChange={(e) => setProfileName(e.target.value)}
          required
        />

        <input
          type="tel"
          placeholder="Mobile Number"
          value={profilePhone}
          onChange={(e) => setProfilePhone(e.target.value)}
          required
        />
<select
  value={profileGender}
  onChange={(e) => setProfileGender(e.target.value)}
  required
>
  <option value="">Select Gender</option>
  <option value="Male">Male</option>
  <option value="Female">Female</option>
  <option value="Non-binary">Non-binary</option>
</select>
        <input
          type="email"
          value={authUser?.email || ''}
          disabled
        />

        <button
          type="submit"
          className="auth-submit"
          disabled={profileSaving}
        >
          {profileSaving ? 'Saving...' : 'Save Profile'}
        </button>

      </form>

    </div>
  </div>
)}
      {/* LOCATION SELECTION POPUP */}
      {/* MANDATORY TERMS & CONDITIONS ACCEPTANCE */}
{showTermsAcceptance && (
  <div className="auth-overlay">
    <div className="auth-box">

      <h2>Updated Terms & Conditions</h2>

      <p>
        Before continuing to use RouteMatee, please review and accept
        our Terms & Conditions and Privacy Policy.
      </p>

      <label className="auth-terms">
        <input
          type="checkbox"
          checked={termsCheckboxAccepted}
          onChange={(e) =>
            setTermsCheckboxAccepted(e.target.checked)
          }
        />

        <span>
          I have read and agree to the{' '}
          <Link to="/terms" target="_blank" rel="noopener noreferrer">
            Terms & Conditions
          </Link>
          {' '}and{' '}
          <Link to="/privacy" target="_blank" rel="noopener noreferrer">
            Privacy Policy
          </Link>.
        </span>
      </label>

      <button
        type="button"
        className="auth-submit"
        onClick={handleTermsAcceptance}
        disabled={!termsCheckboxAccepted || termsSaving}
      >
        {termsSaving ? 'Saving...' : 'Accept & Continue'}
      </button>

    </div>
  </div>
)}
      {showManageAccount && (
  <div className="location-modal-overlay">
    <div className="location-modal manage-account-modal">

      <button
        type="button"
        className="location-modal-close"
        onClick={() => setShowManageAccount(false)}
      >
        &#10005;
      </button>

      <h2>Manage Account</h2>

<p>Manage your RouteMatee account and connected Google accounts.</p>

      <div className="account-info">
        <h3>Profile Information</h3>

        <p>
          <strong>Name:</strong>{' '}
          {authUser.user_metadata?.full_name || 'RouteMatee User'}
        </p>

        <p>
          <strong>Registered Gmail:</strong>{' '}
          {authUser.email}
        </p>
      </div>

      <div className="account-info">
        <h3>Connected Google Accounts</h3>

        <p>
          Connected Gmail accounts: {
            authUser.identities?.filter(
              identity => identity.provider === 'google'
            ).length || 0
          }
        </p>

        {authUser.identities
          ?.filter(identity => identity.provider === 'google')
          .map(identity => (
            <p key={identity.id}>
              {identity.identity_data?.email || authUser.email}
            </p>
          ))}

        <button
          type="button"
          className="book-slot-btn"
          onClick={async () => {
  try {
    const {
      data: { session },
      error: sessionError
    } = await supabase.auth.getSession()

    if (sessionError) throw sessionError

    if (!session) {
      alert('Your login session has expired. Please log in again.')
      return
    }

    const { error } = await supabase.auth.linkIdentity({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
        queryParams: {
          prompt: 'select_account'
        }
      }
    })

    if (error) throw error

  } catch (error) {
    console.error('Google account linking error:', error)
    alert(error.message || 'Unable to connect Google account.')
  }
}}
        >
          + Add another Google account
        </button>
      </div>

      <button
        type="button"
        className="book-slot-btn"
        onClick={() => setShowManageAccount(false)}
      >
        Close
      </button>

    </div>
  </div>
)}
{showPreviousRides && (
  <div className="location-modal-overlay">
    <div className="location-modal manage-account-modal">

      <button
        type="button"
        className="location-modal-close"
        onClick={() => setShowPreviousRides(false)}
      >
        &#10005;
      </button>

      <h2>Previous Rides</h2>

      {showPreviousRides && (
  <div className="previous-rides-section">

    <h3>My Previous Rides</h3>

    {passengerBookingLoading ? (
      <p>Loading your previous rides...</p>
    ) : passengerRequests.length === 0 ? (
      <p>You haven't completed any rides yet.</p>
    ) : (
      passengerRequests.map(ride => (
          <div
            className="published-journey-card"
            key={ride.booking_id}
          >
            <h3>
  {ride.booking_status === 'accepted' && 'Accepted Ride'}
  {ride.booking_status === 'pending' && 'Pending Request'}
  {ride.booking_status === 'rejected' && 'Rejected Request'}
  {ride.booking_status === 'cancelled' && 'CANCELLED'}
  {ride.booking_status === 'trip_cancelled' && 'TRIP CANCELLED'}
</h3>

            <p><strong>From:</strong> {ride.pickup_location}</p>
            <p><strong>To:</strong> {ride.drop_location}</p>
            <p><strong>Date:</strong> {ride.departure_date}</p>
            <p><strong>Time:</strong> {ride.departure_time}</p>
           <p><strong>Publisher:</strong> {ride.publisher_name}</p>
<p><strong>Gender:</strong> {ride.publisher_gender || 'Not provided'}</p>
            {ride.booking_status === 'accepted' && (
  <div className="ride-rating-section">
              <h4>Rate Your Ride</h4>

              {savedRatings.find(r => r.booking_id === ride.booking_id) ? (
                <div className="rating-submitted">
                  <p className="rating-thank-you">Thanks for sharing your experience!</p>

                  <div className="ride-rating-stars submitted-stars">
                    {[1, 2, 3, 4, 5].map(star => (
                      <span
                        key={star}
                        className={
                          star <= savedRatings.find(r => r.booking_id === ride.booking_id).rating
                            ? 'selected'
                            : ''
                        }
                      >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M12 2.5l2.9 5.88 6.49.94-4.7 4.58 1.11 6.47L12 17.32l-5.8 3.05 1.11-6.47-4.7-4.58 6.49-.94L12 2.5z" />
                        </svg>
                      </span>
                    ))}
                  </div>

                  {savedRatings.find(r => r.booking_id === ride.booking_id).review && (
                    <p className="rating-saved-review">
                      Your review: {savedRatings.find(r => r.booking_id === ride.booking_id).review}
                    </p>
                  )}
                </div>
              ) : (
                <>
                  <p className="rating-prompt">How was your travel experience?</p>

                  <div className="ride-rating-stars">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        type="button"
                        key={star}
                        aria-label={`Rate ${star} out of 5 stars`}
                        aria-pressed={
                          star <= (rideRatings[ride.booking_id]?.rating || 0)
                        }
                        className={
                          star <= (rideRatings[ride.booking_id]?.rating || 0)
                            ? 'selected'
                            : ''
                        }
                        onClick={() =>
                          setRideRatings(prev => ({
                            ...prev,
                            [ride.booking_id]: {
                              ...(prev[ride.booking_id] || {}),
                              rating: star
                            }
                          }))
                        }
                      >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M12 2.5l2.9 5.88 6.49.94-4.7 4.58 1.11 6.47L12 17.32l-5.8 3.05 1.11-6.47-4.7-4.58 6.49-.94L12 2.5z" />
                        </svg>
                      </button>
                    ))}
                  </div>

                  <div className="rating-feedback">
                    {(
                      ['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][
                        (rideRatings[ride.booking_id]?.rating || 0) - 1
                      ]
                    ) || 'Tap a star to rate'}
                  </div>

                  <textarea
                    placeholder="Tell us about your journey (optional)"
                    value={rideRatings[ride.booking_id]?.review || ''}
                    onChange={e =>
                      setRideRatings(prev => ({
                        ...prev,
                        [ride.booking_id]: {
                          ...(prev[ride.booking_id] || {}),
                          review: e.target.value
                        }
                      }))
                    }
                  />

                  <button
                    type="button"
                    className="book-slot-btn"
                    onClick={() => handleSubmitRating(ride)}
                    disabled={
                      ratingSubmittingId === ride.booking_id ||
                      !rideRatings[ride.booking_id]?.rating
                    }
                  >
                    {ratingSubmittingId === ride.booking_id
                      ? 'Submitting...'
                      : 'Submit Rating'}
                  </button>
                </>
              )}
            </div>
            )}
            <p><strong>Seats:</strong> {ride.seats_requested}</p>
          </div>
        ))
    )}

  </div>
)}

      <button
        type="button"
        className="book-slot-btn"
        onClick={() => setShowPreviousRides(false)}
      >
        Close
      </button>

    </div>
  </div>
)}

{/* NOTIFICATIONS POPUP */}
{showNotifications && (
  <div className="location-modal-overlay">
    <div className="location-modal manage-account-modal">

      <button
        type="button"
        className="location-modal-close"
        onClick={() => setShowNotifications(false)}
      >
        &#10005;
      </button>

      <h2>
        Notifications
        {notifications.filter(n => !n.is_read).length > 0 && (
          <span className="journey-badge">
            {notifications.filter(n => !n.is_read).length} NEW
          </span>
        )}
      </h2>

      {notificationLoading ? (
        <p>Loading notifications...</p>
      ) : notifications.length === 0 ? (
        <p>You don't have any notifications yet.</p>
      ) : (
        notifications.map(notification => (
          <div className="published-journey-card" key={notification.id}>
            <p>{notification.message}</p>
            <p>{new Date(notification.created_at).toLocaleString()}</p>

            {!notification.is_read && (
              <button
                type="button"
                onClick={async () => {
                  const { error } = await supabase
                    .from('notifications')
                    .update({ is_read: true })
                    .eq('id', notification.id)

                  if (error) {
                    console.error('Notification update error:', error)
                    return
                  }

                  setNotifications(prev =>
                    prev.map(n =>
                      n.id === notification.id
                        ? { ...n, is_read: true }
                        : n
                    )
                  )
                }}
              >
                Mark as Read
              </button>
            )}
          </div>
        ))
      )}

      <button
        type="button"
        className="book-slot-btn"
        onClick={() => setShowNotifications(false)}
      >
        Close
      </button>

    </div>
  </div>
)}

{/* PUBLISHED JOURNEYS POPUP */}
{showPublishedJourneys && (
  <div className="location-modal-overlay">
    <div className="location-modal manage-account-modal">

      <button
        type="button"
        className="location-modal-close"
        onClick={() => setShowPublishedJourneys(false)}
      >
        &#10005;
      </button>

      <h2>Published Journeys</h2>
      <p>Manage the trips you have published.</p>

      {publishedJourneysLoading ? (
        <p>Loading your journeys...</p>
      ) : myPublishedJourneys.length === 0 ? (
        <p>You haven't published any journeys yet.</p>
      ) : (
        myPublishedJourneys.map(journey => (
          <div className="published-journey-card" key={journey.id}>
            <h3>
              {journey.pickup_location} → {journey.drop_location}
            </h3>

            <p>Date: {journey.departure_date}</p>
            <p>Time: {journey.departure_time}</p>
            <p>Available seats: {journey.available_seats}</p>
            <p>
              Status: {journey.journey_status || journey.status || 'Upcoming'}
            </p>

            {(journey.journey_status || journey.status) !== 'cancelled' && (
              <button
                type="button"
                className="cancel-booking-btn"
                onClick={() => handleCancelEntireTripClick(journey)}
              >
                Cancel Entire Trip
              </button>
            )}
          </div>
        ))
      )}

      <button
        type="button"
        className="book-slot-btn"
        onClick={() => setShowPublishedJourneys(false)}
      >
        Close
      </button>

    </div>
  </div>
)}

{/* CANCEL ENTIRE TRIP CONFIRMATION MODAL */}
{tripToCancel && (
  <div className="location-modal-overlay">
    <div className="location-modal manage-account-modal">

      <h2>Cancel Entire Trip?</h2>

      <p>
        Are you sure you want to cancel this entire trip?
      </p>

      <div className="published-journey-card">
        <h3>
          {tripToCancel.pickup_location} → {tripToCancel.drop_location}
        </h3>
        <p>Date: {tripToCancel.departure_date}</p>
        <p>Time: {tripToCancel.departure_time}</p>
      </div>

      <p>
        <strong>Important:</strong> All pending and accepted passenger
        bookings for this trip will be cancelled. Affected passengers
        will receive an in-app notification. This action cannot be undone.
      </p>

      <div className="booking-actions">
        <button
          type="button"
          onClick={() => setTripToCancel(null)}
          disabled={cancellingTrip}
        >
          Go Back
        </button>

        <button
          type="button"
          className="cancel-booking-btn"
          onClick={handleConfirmCancelEntireTrip}
          disabled={cancellingTrip}
        >
          {cancellingTrip
            ? 'Cancelling...'
            : 'Yes, Cancel Entire Trip'}
        </button>
      </div>

    </div>
  </div>
)}
{/* LOGOUT CONFIRMATION MODAL */}
{showLogoutConfirm && (
  <div className="location-modal-overlay">
    <div className="location-modal manage-account-modal logout-confirm-modal">

      <h2>Confirm Logout</h2>

      <p>
        Are you sure you want to log out of your RouteMatee account?
      </p>

      <div className="booking-actions">
        <button
          type="button"
          onClick={() => setShowLogoutConfirm(false)}
        >
          Cancel
        </button>

        <button
          type="button"
          className="cancel-booking-btn"
          onClick={async () => {
            const { error } = await supabase.auth.signOut()

            if (error) {
              alert(error.message)
              return
            }

            setShowLogoutConfirm(false)
            setShowProfileMenu(false)
            setMobileOpen(false)
            setMobileProfileOpen(false)
          }}
        >
          Yes, Logout
        </button>
      </div>

    </div>
  </div>
)}
{showMyProfile && (
  <div className="location-modal-overlay">
    <div className="location-modal manage-account-modal">

      <button
        type="button"
        className="location-modal-close"
        onClick={() => setShowMyProfile(false)}
      >
       &#10005;
      </button>

      <h2>My Profile</h2>

      <div className="account-info">
        <h3>Profile Information</h3>

        <p>
          <strong>Name:</strong>{' '}
          {authUser.user_metadata?.full_name || 'RouteMatee User'}
        </p>

        <p>
          <strong>Email:</strong>{' '}
          {authUser.email}
        </p>
<p>
  <strong>Gender:</strong>{' '}
  {profileGender || 'Not provided'}
</p>
        <p>
          <strong>Account:</strong> Google / RouteMatee
        </p>
      </div>

      <button
        type="button"
        className="book-slot-btn"
        onClick={() => setShowMyProfile(false)}
      >
        Close
      </button>

    </div>
  </div>
)}
{showLocationPicker && (
  <div className="location-modal-overlay">

    <div className="location-modal">

      <button
        type="button"
        className="location-modal-close"
        onClick={() => setShowLocationPicker(false)}
      >
        &#10005;
      </button>

      <LocationPicker
        key={locationType}
        title={
          locationType === 'pickup'
            ? 'Choose Pickup Location'
            : 'Choose Destination'
        }
        onSelect={handleLocationSelect}
      />

      <button
        type="button"
        className="btn location-confirm"
        onClick={() => setShowLocationPicker(false)}
      >
        Confirm Location
      </button>

    </div>

  </div>
)}

    </div>
  )
}










