import { useState, useEffect } from 'react'
import './SleepLog.css'

const qualityLabel = ['Terrible', 'Poor', 'Okay', 'Good', 'Excellent']

function getQualityColor(quality) {
  if (quality <= 2) return '#fc8181'
  if (quality === 3) return '#ed8936'
  return '#68d391'
}

function getSleepHoursColor(hours) {
  if (hours >= 6.5 && hours <= 8.5) return '#68d391'    // green - ideal (with buffer)
  if ((hours >= 6 && hours < 6.5) || (hours > 8.5 && hours <= 9.5)) return '#ed8936'  // orange - okay
  return '#fc8181'  // red - poor
}

function getSleepHoursLabel(hours) {
  if (hours >= 6.5 && hours <= 8.5) return 'Ideal'
  if ((hours >= 6 && hours < 6.5) || (hours > 8.5 && hours <= 9.5)) return 'Okay'
  return 'Poor'
}

function calculateHours(sleepTime, wakeTime) {
  if (!sleepTime || !wakeTime) return null
  const [sleepH, sleepM] = sleepTime.split(':').map(Number)
  const [wakeH, wakeM] = wakeTime.split(':').map(Number)
  let sleepMinutes = sleepH * 60 + sleepM
  let wakeMinutes = wakeH * 60 + wakeM
  if (wakeMinutes < sleepMinutes) wakeMinutes += 24 * 60
  const diff = wakeMinutes - sleepMinutes
  const hours = Math.floor(diff / 60)
  const minutes = diff % 60
  return { hours, minutes, total: diff / 60 }
}

function SleepLog() {
  const [entries, setEntries] = useState([])
  const [form, setForm] = useState({
    sleepTime: '',
    wakeTime: '',
    quality: 3,
    notes: ''
  })

  useEffect(() => {
    const saved = localStorage.getItem('healthify-sleep')
    if (saved) setEntries(JSON.parse(saved))
  }, [])

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function handleAdd() {
    if (!form.sleepTime || !form.wakeTime) return
    const duration = calculateHours(form.sleepTime, form.wakeTime)
    const newEntry = {
      ...form,
      id: Date.now(),
      date: new Date().toLocaleDateString(),
      duration
    }
    const updated = [newEntry, ...entries]
    setEntries(updated)
    localStorage.setItem('healthify-sleep', JSON.stringify(updated))
    setForm({ sleepTime: '', wakeTime: '', quality: 3, notes: '' })
  }

  function handleDelete(id) {
    const updated = entries.filter(e => e.id !== id)
    setEntries(updated)
    localStorage.setItem('healthify-sleep', JSON.stringify(updated))
  }

  const duration = calculateHours(form.sleepTime, form.wakeTime)

  const avgSleep = entries.length > 0
    ? (entries.reduce((sum, e) => sum + e.duration.total, 0) / entries.length).toFixed(1)
    : 0
  const avgQuality = entries.length > 0
    ? (entries.reduce((sum, e) => sum + Number(e.quality), 0) / entries.length).toFixed(1)
    : 0

  return (
    <div className="sleep-log">

      {/* Left Side - Form */}
      <div className="sleep-log-left">
        <h1>Sleep Log</h1>
        <p className="page-subtitle" style={{ color: 'var(--text-light)', marginBottom: '0' }}>
          Track your sleep every night
        </p>

        <div className="sleep-form-card">
          <h2>Log Sleep</h2>

          <div className="form-row">
            <div className="form-group">
              <label>Sleep Time</label>
              <input
                type="time"
                name="sleepTime"
                value={form.sleepTime}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Wake Time</label>
              <input
                type="time"
                name="wakeTime"
                value={form.wakeTime}
                onChange={handleChange}
              />
            </div>
          </div>

          {duration && (
            <div className="duration-display">
              {duration.hours}h {duration.minutes}m of sleep
            </div>
          )}


          <div className="form-group">
            <label>Notes (optional)</label>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              placeholder="e.g. Woke up in the middle of the night..."
            />
          </div>

          <button className="sleep-add-btn" onClick={handleAdd}>+ Log Sleep</button>
        </div>
      </div>

      {/* Right Side */}
      <div className="sleep-log-right">

        <div className="sleep-stats-row">
          <div className="sleep-stat-card">
            <div className="stat-value">{avgSleep}h</div>
            <div className="stat-label">Avg Sleep</div>
          </div>
          <div className="sleep-stat-card">
            <div className="stat-value">{avgQuality}/5</div>
            <div className="stat-label">Avg Quality</div>
          </div>
          <div className="sleep-stat-card">
            <div className="stat-value">{entries.length}</div>
            <div className="stat-label">Total Logs</div>
          </div>
        </div>

        <div className="sleep-timeline">
          <h2>Recent Sleep</h2>
          {entries.length === 0 ? (
            <div className="sleep-empty">
              <p>No sleep logged yet</p>
              <p>Start tracking your sleep tonight!</p>
            </div>
          ) : (
            entries.map(entry => (
              <div className="sleep-entry" key={entry.id}>
                <div className="sleep-entry-left">
                  <div className="sleep-entry-info">
                    <h3>{entry.date}</h3>
                    <p>{entry.sleepTime} → {entry.wakeTime}</p>
                    <div className="entry-quality-bar-bg">
                      <div
                        className="entry-quality-bar-fill"
                        style={{
                          width: `${Math.min((entry.duration.total / 10) * 100, 100)}%`,
                          backgroundColor: getSleepHoursColor(entry.duration.total)
                        }}
                      />
                    </div>
                    {entry.notes && <p style={{ marginTop: '4px', fontStyle: 'italic' }}>{entry.notes}</p>}
                  </div>
                </div>
                <div className="sleep-entry-right">
                  <span className="sleep-hours">{entry.duration.hours}h {entry.duration.minutes}m</span>
                  <span className="sleep-quality" style={{ color: getSleepHoursColor(entry.duration.total) }}>
                    {getSleepHoursLabel(entry.duration.total)}
                  </span>
                  <button className="sleep-delete-btn" onClick={() => handleDelete(entry.id)}>🗑️</button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  )
}

export default SleepLog