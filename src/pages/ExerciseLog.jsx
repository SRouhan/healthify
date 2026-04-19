import { useState, useEffect } from 'react'
import './ExerciseLog.css'

const exerciseEmoji = {
  cardio: '🏃',
  strength: '💪',
  flexibility: '🧘',
  sports: '⚽'
}

function ExerciseLog() {
  const [entries, setEntries] = useState([])
  const [form, setForm] = useState({
    name: '',
    type: 'cardio',
    duration: '',
    intensity: 'medium',
    calories: '',
    notes: ''
  })

  useEffect(() => {
    const saved = localStorage.getItem('healthify-exercise')
    if (saved) setEntries(JSON.parse(saved))
  }, [])

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function handleAdd() {
    if (!form.name || !form.duration) return
    const newEntry = {
      ...form,
      id: Date.now(),
      date: new Date().toLocaleDateString(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
    const updated = [newEntry, ...entries]
    setEntries(updated)
    localStorage.setItem('healthify-exercise', JSON.stringify(updated))
    setForm({ name: '', type: 'cardio', duration: '', intensity: 'medium', calories: '', notes: '' })
  }

  function handleDelete(id) {
    const updated = entries.filter(e => e.id !== id)
    setEntries(updated)
    localStorage.setItem('healthify-exercise', JSON.stringify(updated))
  }

  const todayEntries = entries.filter(e => e.date === new Date().toLocaleDateString())
  const totalMinutes = todayEntries.reduce((sum, e) => sum + Number(e.duration), 0)
  const totalCalories = todayEntries.reduce((sum, e) => sum + Number(e.calories || 0), 0)

  return (
    <div className="exercise-log">

      {/* Left Side - Form */}
      <div className="exercise-log-left">
        <h1> Exercise Log</h1>
        <p className="page-subtitle" style={{ color: 'var(--text-light)' }}>
          Track your workouts every day
        </p>

        <div className="exercise-form-card">
          <h2>Log Exercise</h2>

          <div className="form-group">
            <label>Exercise Name</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Morning Run"
            />
          </div>

          <div className="form-group">
            <label>Type</label>
            <select name="type" value={form.type} onChange={handleChange}>
              <option value="cardio"> Cardio</option>
              <option value="strength"> Strength</option>
              <option value="flexibility"> Flexibility</option>
              <option value="sports"> Sports</option>
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Duration (mins)</label>
              <input
                type="number"
                name="duration"
                value={form.duration}
                onChange={handleChange}
                placeholder="30"
              />
            </div>
            <div className="form-group">
              <label>Calories Burned</label>
              <input
                type="number"
                name="calories"
                value={form.calories}
                onChange={handleChange}
                placeholder="200"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Intensity</label>
            <div className="intensity-selector">
              {['low', 'medium', 'high'].map(level => (
                <button
                  key={level}
                  className={`intensity-btn ${level} ${form.intensity === level ? 'active' : ''}`}
                  onClick={() => setForm({ ...form, intensity: level })}
                >
                  {level === 'low' ? '🟢 Low' : level === 'medium' ? '🟡 Medium' : '🔴 High'}
                </button>
              ))}
            </div>
          </div>

          <button className="exercise-add-btn" onClick={handleAdd}>+ Log Exercise</button>
        </div>
      </div>

      {/* Right Side */}
      <div className="exercise-log-right">

        <div className="exercise-stats-row">
          <div className="exercise-stat-card">
            <div className="stat-value">{totalMinutes}m</div>
            <div className="stat-label">Today's Minutes</div>
          </div>
          <div className="exercise-stat-card">
            <div className="stat-value">{totalCalories}</div>
            <div className="stat-label">Calories Burned</div>
          </div>
          <div className="exercise-stat-card">
            <div className="stat-value">{todayEntries.length}</div>
            <div className="stat-label">Workouts Today</div>
          </div>
        </div>

        <div className="exercise-entries">
          <h2>Today's Workouts</h2>
          {todayEntries.length === 0 ? (
            <div className="exercise-empty">
              <p>No workouts logged today</p>
              <p>Get moving and log your first workout!</p>
            </div>
          ) : (
            <div className="exercise-grid">
              {todayEntries.map(entry => (
                <div className={`exercise-card ${entry.intensity}`} key={entry.id}>
                  <button className="exercise-delete-btn" onClick={() => handleDelete(entry.id)}>🗑️</button>
                  <div className="exercise-card-header">
                    <h3>{exerciseEmoji[entry.type]} {entry.name}</h3>
                    <span className="exercise-type-tag">{entry.type}</span>
                  </div>
                  <div className="exercise-card-stats">
                    <div className="exercise-card-stat">
                      <span className="value">{entry.duration}m</span>
                      <span className="label">Duration</span>
                    </div>
                    {entry.calories && (
                      <div className="exercise-card-stat">
                        <span className="value">{entry.calories}</span>
                        <span className="label">Calories</span>
                      </div>
                    )}
                  </div>
                  <span className={`intensity-badge ${entry.intensity}`}>
                    ● {entry.intensity} intensity
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

    </div>
  )
}

export default ExerciseLog