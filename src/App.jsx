import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import Analysis from './pages/Analysis'
import Profile from './pages/Profile'
import FoodLog from './pages/FoodLog'
import SleepLog from './pages/SleepLog'
import ExerciseLog from './pages/ExerciseLog'
import ScreenTimeLog from './pages/ScreenTimeLog'
import './App.css'

function Layout() {
  const location = useLocation()
  const hideNavbar = location.pathname === '/'

  if (hideNavbar) {
    return (
      <Routes>
        <Route path="/" element={<Landing />} />
      </Routes>
    )
  }

  return (
    <div className="app-layout">
      <Navbar />
      <div className="app-content">
        <Routes>
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/analysis" element={<ProtectedRoute><Analysis /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/food" element={<ProtectedRoute><FoodLog /></ProtectedRoute>} />
          <Route path="/sleep" element={<ProtectedRoute><SleepLog /></ProtectedRoute>} />
          <Route path="/exercise" element={<ProtectedRoute><ExerciseLog /></ProtectedRoute>} />
          <Route path="/screentime" element={<ProtectedRoute><ScreenTimeLog /></ProtectedRoute>} />
        </Routes>
      </div>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  )
}

export default App