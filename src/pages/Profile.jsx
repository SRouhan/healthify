import { useState, useEffect } from 'react'
import './Profile.css'

function Profile() {
  const [profile, setProfile] = useState({
    name: '',
    age: '',
    gender: '',
    height: '',
    weight: '',
    targetSleep: '',
    targetSteps: '',
    maxScreenTime: ''
  })
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const savedProfile = localStorage.getItem('healthify-profile')
    if (savedProfile) {
      setProfile(JSON.parse(savedProfile))
    }
  }, [])

  function handleChange(e) {
    setProfile({ ...profile, [e.target.name]: e.target.value })
  }

  function handleSave() {
    localStorage.setItem('healthify-profile', JSON.stringify(profile))
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="profile">
      <h1>My Profile</h1>
      <p className="profile-subtitle">This info helps us calculate your health scores accurately</p>

      <div className="profile-card">
        <h2>Personal Info</h2>
        <div className="form-row">
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              value={profile.name}
              onChange={handleChange}
              placeholder="John Doe"
            />
          </div>
          <div className="form-group">
            <label>Age</label>
            <input
              type="number"
              name="age"
              value={profile.age}
              onChange={handleChange}
              placeholder="25"
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Gender</label>
            <select name="gender" value={profile.gender} onChange={handleChange}>
              <option value="">Select</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="form-group">
            <label>Height (cm)</label>
            <input
              type="number"
              name="height"
              value={profile.height}
              onChange={handleChange}
              placeholder="175"
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Weight (kg)</label>
            <input
              type="number"
              name="weight"
              value={profile.weight}
              onChange={handleChange}
              placeholder="70"
            />
          </div>
        </div>
      </div>

      <div className="profile-card">
        <h2>Daily Goals</h2>
        <div className="form-row">
          <div className="form-group">
            <label>Target Sleep (hours)</label>
            <input
              type="number"
              name="targetSleep"
              value={profile.targetSleep}
              onChange={handleChange}
              placeholder="8"
            />
          </div>
          <div className="form-group">
            <label>Target Steps</label>
            <input
              type="number"
              name="targetSteps"
              value={profile.targetSteps}
              onChange={handleChange}
              placeholder="10000"
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Max Screen Time (hours)</label>
            <input
              type="number"
              name="maxScreenTime"
              value={profile.maxScreenTime}
              onChange={handleChange}
              placeholder="4"
            />
          </div>
        </div>
      </div>

      <div className="profile-card">
        <button className="save-btn" onClick={handleSave}>Save Profile</button>
        {saved && <p className="save-success">✅ Profile saved successfully!</p>}
      </div>

    </div>
  )
}

export default Profile