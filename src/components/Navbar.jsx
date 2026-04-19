import { Link, useLocation, useNavigate } from 'react-router-dom'
import { auth } from '../firebase'
import { signOut } from 'firebase/auth'
import './Navbar.css'

function Navbar() {
  const location = useLocation()
  const navigate = useNavigate()

  async function handleLogout() {
    await signOut(auth)
    navigate('/')
  }

  return (
    <nav className="navbar">
      <div className="navbar-logo">Healthify</div>
      <ul>
        <li><Link to="/dashboard" className={location.pathname === '/dashboard' ? 'active' : ''}>🏠 Dashboard</Link></li>
        <li><Link to="/food" className={location.pathname === '/food' ? 'active' : ''}>🥗 Food Log</Link></li>
        <li><Link to="/sleep" className={location.pathname === '/sleep' ? 'active' : ''}>😴 Sleep Log</Link></li>
        <li><Link to="/exercise" className={location.pathname === '/exercise' ? 'active' : ''}>🏃 Exercise Log</Link></li>
        <li><Link to="/screentime" className={location.pathname === '/screentime' ? 'active' : ''}>📱 Screen Time</Link></li>
        <li><Link to="/analysis" className={location.pathname === '/analysis' ? 'active' : ''}>📊 Analysis</Link></li>
        <li><Link to="/profile" className={location.pathname === '/profile' ? 'active' : ''}>👤 Profile</Link></li>
      </ul>
      <button className="logout-btn" onClick={handleLogout}>🚪 Log Out</button>
    </nav>
  )
}

export default Navbar