import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { auth } from '../firebase'
import { onAuthStateChanged } from 'firebase/auth'

function ProtectedRoute({ children }) {
  const [checking, setChecking] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, user => {
      if (!user) navigate('/')
      setChecking(false)
    })
    return () => unsubscribe()
  }, [])

  if (checking) return <p style={{ padding: '32px' }}>Loading...</p>
  return children
}

export default ProtectedRoute