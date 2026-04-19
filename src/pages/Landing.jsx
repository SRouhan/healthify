import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { auth } from '../firebase'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from 'firebase/auth'
import './Landing.css'

function Landing() {
  const [showModal, setShowModal] = useState(null)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit() {
    setError('')
    if (!form.email || !form.password) {
      setError('Please fill in all fields')
      return
    }
    setLoading(true)
    try {
      if (showModal === 'signup') {
        await createUserWithEmailAndPassword(auth, form.email, form.password)
        if (form.name) {
          localStorage.setItem('healthify-profile', JSON.stringify({ name: form.name }))
        }
      } else {
        await signInWithEmailAndPassword(auth, form.email, form.password)
      }
      navigate('/dashboard')
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') setError('Email already in use')
      else if (err.code === 'auth/invalid-email') setError('Invalid email address')
      else if (err.code === 'auth/wrong-password') setError('Wrong password')
      else if (err.code === 'auth/weak-password') setError('Password must be at least 6 characters')
      else if (err.code === 'auth/invalid-credential') setError('Invalid email or password')
      else setError('Something went wrong. Please try again.')
    }
    setLoading(false)
  }

  return (
    <div className="landing">

      {/* Left Half */}
      <div className="landing-left">
        <h1 className="landing-title">Healthify</h1>
        <p className="landing-tagline">Your personal health companion</p>
        <p className="landing-description">
          Track your food, sleep, exercise and screen time all in one place.
          Get detailed analysis and insights to help you live a healthier life.
        </p>
        <div className="landing-features">
          <span>🥗 Nutrition</span>
          <span>😴 Sleep</span>
          <span>🏃 Exercise</span>
          <span>📱 Screen Time</span>
        </div>
      </div>

      {/* Right Half */}
      <div className="landing-right">
        <div className="landing-card">
          <h2>Get Started</h2>
          <p>Join Healthify and start your health journey today</p>
          <button className="btn-primary" onClick={() => { setShowModal('login'); setError('') }}>
            Log In
          </button>
          <button className="btn-secondary" onClick={() => { setShowModal('signup'); setError('') }}>
            Sign Up
          </button>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>{showModal === 'login' ? 'Log In' : 'Sign Up'}</h2>

            {showModal === 'signup' && (
              <input
                type="text"
                name="name"
                placeholder="Full Name"
                value={form.name}
                onChange={handleChange}
              />
            )}
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
            />
            <input
              type="password"
              name="password"
              placeholder="Password (min 6 characters)"
              value={form.password}
              onChange={handleChange}
            />

            {error && <p style={{ color: 'red', fontSize: '0.85rem' }}>{error}</p>}

            <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
              {loading ? 'Please wait...' : showModal === 'login' ? 'Log In' : 'Sign Up'}
            </button>

            <button className="btn-close" onClick={() => setShowModal(null)}>✕</button>
          </div>
        </div>
      )}

    </div>
  )
}

export default Landing