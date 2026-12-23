import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function Auth({ onClose }) {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [gender, setGender] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [termsAccepted, setTermsAccepted] = useState(false)

 // Save profile in Supabase
async function saveProfile(
  user,
  phoneNumber = '',
  fullName = '',
  includeConsent = false
) {
  const profileData = {
  id: user.id,
  full_name:
    fullName ||
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    '',
  phone:
    phoneNumber ||
    user.user_metadata?.phone ||
    '',
  email: user.email,
  ...(user.user_metadata?.gender
    ? { gender: user.user_metadata.gender }
    : {})
}

 const consentAccepted =
  includeConsent || user.user_metadata?.terms_accepted === true

if (consentAccepted) {
  profileData.terms_accepted = true
  profileData.terms_accepted_at =
    user.user_metadata?.terms_accepted_at ||
    new Date().toISOString()

  profileData.terms_version =
    user.user_metadata?.terms_version || '1.0'

  profileData.privacy_version =
    user.user_metadata?.privacy_version || '1.0'
}

  const { error } = await supabase
    .from('profiles')
    .upsert(profileData, { onConflict: 'id' })

  if (error) throw error
}

  // Google Login / Signup
  async function handleGoogleLogin() {
    if (!supabase) {
      setMessage('Supabase is not configured.')
      return
    }

    // Mandatory signup validation
    if (mode === 'signup') {
      if (!termsAccepted) {
        setMessage('Please accept the Terms & Conditions and Privacy Policy.')
        return
      }
      if (!name.trim()) {
        setMessage('Please enter your full name.')
        return
      }
if (!gender) {
  setMessage('Please select your gender.')
  return
}
      const cleanPhone = phone.replace(/\D/g, '')

      if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
        setMessage('Please enter a valid 10-digit Indian mobile number.')
        return
      }

      // Save details before Google redirects the browser
     localStorage.setItem(
  'pendingGoogleProfile',
 JSON.stringify({
  name: name.trim(),
  phone: cleanPhone,
  gender: gender,
  terms_accepted: true,
    terms_accepted_at: new Date().toISOString(),
    terms_version: '1.0',
    privacy_version: '1.0'
  })
)
    }

    setLoading(true)
    setMessage('')

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin
        }
      })

      if (error) throw error

    } catch (error) {
      localStorage.removeItem('pendingGoogleProfile')
      setMessage(error.message)
      setLoading(false)
    }
  }

  // Email Login and Registration
  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')

    if (!supabase) {
      setMessage('Supabase is not configured.')
      return
    }

    if (mode === 'signup' && !termsAccepted) {
      setMessage('Please accept the Terms & Conditions and Privacy Policy.')
      return
    }

    setLoading(true)

    try {
      if (mode === 'signup') {
        if (!gender) {
  throw new Error('Please select your gender.')
}
        const cleanPhone = phone.replace(/\D/g, '')

        if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
          throw new Error('Enter a valid 10-digit Indian mobile number.')
        }

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
  data: {
    full_name: name.trim(),
    phone: cleanPhone,
    gender: gender,
    terms_accepted: true,
    terms_accepted_at: new Date().toISOString(),
    terms_version: '1.0',
    privacy_version: '1.0'
  }
}
        })

        if (error) throw error

        if (data.session) {
          await saveProfile(data.user, cleanPhone, name.trim(), true)
          setMessage('Account created successfully!')
          onClose?.()
        } else {
          setMessage(
            'Registration successful! Please check your email to confirm your account.'
          )
        }

      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password
        })

        if (error) throw error

        await saveProfile(data.user)

        setMessage('Login successful!')
        onClose?.()
      }

    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-overlay">
      <div className="auth-box">

        <button
          className="auth-close"
          onClick={onClose}
          type="button"
        >
           &#10005;
        </button>

        <h2>
          {mode === 'login' ? 'Welcome Back!' : 'Join RouteMatee'}
        </h2>

        <p>
          {mode === 'login'
            ? 'Log in to continue your journey.'
            : 'Create your account and start sharing rides.'}
        </p>

        {mode === 'signup' && (
          <label className="auth-terms">
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => {
                setTermsAccepted(e.target.checked)
                setMessage('')
              }}
            />
            <span>
              I agree to the <Link to="/terms" target="_blank" rel="noopener noreferrer">Terms & Conditions</Link>
              {' '}and <Link to="/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</Link>.
            </span>
          </label>
        )}

        {/* GOOGLE LOGIN / SIGNUP */}
        <button
          type="button"
          className="google-login"
          onClick={handleGoogleLogin}
          disabled={loading}
        >
          <span className="google-icon">G</span>
          {loading ? 'Please wait...' : 'Continue with Google'}
        </button>

        <div className="auth-divider">
          <span>OR</span>
        </div>

        {/* EMAIL LOGIN / SIGNUP */}
        <form onSubmit={handleSubmit}>

          {mode === 'signup' && (
            <>
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <input
                type="tel"
                placeholder="10-digit Mobile Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                maxLength={10}
                required
              />
              <select
  value={gender}
  onChange={(e) => setGender(e.target.value)}
  required
>
  <option value="">Select Gender</option>
  <option value="Male">Male</option>
  <option value="Female">Female</option>
  <option value="Non-binary">Non-binary</option>
</select>
            </>
          )}

          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password (minimum 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
          />

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Log In'
                : 'Create Account'}
          </button>

        </form>

        {message && (
          <p className="auth-message">{message}</p>
        )}

        <div className="auth-switch">
          {mode === 'login'
            ? "Don't have an account?"
            : 'Already have an account?'}

          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'signup' : 'login')
              setMessage('')
            }}
          >
            {mode === 'login' ? 'Sign Up' : 'Log In'}
          </button>
        </div>

      </div>
    </div>
  )
}

