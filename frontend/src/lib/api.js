?variant="standard" id="62841" title="Updated api.js"}
import { supabase } from './supabase'

// Use Render backend in production and localhost during local development
const API_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD
    ? 'https://routematee-backend.onrender.com/api'
    : 'http://localhost:5000/api')
).replace(/\/$/, '')

// SEARCH AVAILABLE JOURNEYS
export async function searchJourneys(payload) {
  const response = await fetch(`${API_URL}/journeys/search`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.message || 'Could not search journeys.')
  }

  return data
}

// PUBLISH A NEW JOURNEY
export async function publishJourney(payload) {
  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession()

  if (sessionError || !sessionData.session) {
    throw new Error('Please log in before publishing a journey.')
  }

  const response = await fetch(`${API_URL}/journeys/publish`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${sessionData.session.access_token}`
    },
    body: JSON.stringify(payload)
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.message || 'Could not publish journey.')
  }

  return data
}