import { useState, useEffect } from 'react'
import './ScreenTimeLog.css'

const categoryConfig = {
  social: { label: 'Social Media', emoji: '📱', color: '#f687b3' },
  work: { label: 'Work', emoji: '💼', color: '#68d391' },
  entertainment: { label: 'Entertainment', emoji: '🎬', color: '#fc8181' },
  education: { label: 'Education', emoji: '📚', color: '#667eea' },
  other: { label: 'Other', emoji: '🌐', color: '#fbd38d' }
}

const deviceEmoji = {
  phone: '📱',
  laptop: '💻',
  tablet: '📲'
}

function minutesToHours(mins) {
  const h = Math.floor(mins / 60)
  const m = mins % 60
  if (h === 0) return `${m}m`
  if (m === 0) return `${h}h`
  return `${h}h ${m}m`
}

function ScreenTimeLog() {
  const [entries, setEntries] = useState([])
  const [form, setForm] = useState({
    app: '',
    category: 'social',
    minutes: '',
    device: 'phone'
  })

  useEffect(() => {
    const saved = localStorage.getItem('healthify-screentime')
    if (saved) setEntries(JSON.parse(saved))
  }, [])

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function handleAdd() {
    if (!form.app || !form.minutes) return
    const newEntry = {
      ...form,
      id: Date.now(),
      date: new Date().toLocaleDateString(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
    const updated = [newEntry, ...entries]
    setEntries(updated)
    localStorage.setItem('healthify-screentime', JSON.stringify(updated))
    setForm({ app: '', category: 'social', minutes: '', device: 'phone' })
  }

  function handleDelete(id) {
    const updated = entries.filter(e => e.id !== id)
    setEntries(updated)
    localStorage.setItem('healthify-screentime', JSON.stringify(updated))
  }

  const todayEntries = entries.filter(e => e.date === new Date().toLocaleDateString())
  const totalMinutes = todayEntries.reduce((sum, e) => sum + Number(e.minutes), 0)

  const categoryTotals = Object.keys(categoryConfig).map(cat => ({
    key: cat,
    total: todayEntries
      .filter(e => e.category === cat)
      .reduce((sum, e) => sum + Number(e.minutes), 0)
  })).filter(c => c.total > 0)

  const maxTotal = Math.max(...categoryTotals.map(c => c.total), 1)

  return (
    <div className="screen-log">

      {/* Left Side - Form */}
      <div className="screen-log-left">
        <h1>📱 Screen Time</h1>
        <p className="page-subtitle">Track your daily screen usage</p>

        <div className="screen-form-card">
          <h2>📊 Log Screen Time</h2>

          <div className="form-group">
            <label>App / Website</label>
            <input
              type="text"
              name="app"
              value={form.app}
              onChange={handleChange}
              placeholder="e.g. Instagram"
            />
          </div>

          <div className="form-group">
            <label>Category</label>
            <select name="category" value={form.category} onChange={handleChange}>
              {Object.entries(categoryConfig).map(([key, val]) => (
                <option key={key} value={key}>{val.emoji} {val.label}</option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Time (minutes)</label>
              <input
                type="number"
                name="minutes"
                value={form.minutes}
                onChange={handleChange}
                placeholder="30"
              />
            </div>
            <div className="form-group">
              <label>Device</label>
              <select name="device" value={form.device} onChange={handleChange}>
                <option value="phone">📱 Phone</option>
                <option value="laptop">💻 Laptop</option>
                <option value="tablet">📲 Tablet</option>
              </select>
            </div>
          </div>

          <button className="screen-add-btn" onClick={handleAdd}>+ Log Screen Time</button>
        </div>
      </div>

      {/* Right Side */}
      <div className="screen-log-right">

        <div className="screen-stats-row">
          <div className="screen-stat-card">
            <div className="stat-value">{minutesToHours(totalMinutes)}</div>
            <div className="stat-label">Total Today</div>
          </div>
          <div className="screen-stat-card">
            <div className="stat-value">{todayEntries.length}</div>
            <div className="stat-label">Apps Logged</div>
          </div>
          <div className="screen-stat-card">
            <div className="stat-value">{categoryTotals.length}</div>
            <div className="stat-label">Categories</div>
          </div>
        </div>

        {categoryTotals.length > 0 && (
          <div className="category-section">
            <h2>📊 Time by Category</h2>
            {categoryTotals
              .sort((a, b) => b.total - a.total)
              .map(cat => (
                <div className="category-bar-item" key={cat.key}>
                  <div className="category-bar-header">
                    <span className="category-bar-label">
                      {categoryConfig[cat.key].emoji} {categoryConfig[cat.key].label}
                    </span>
                    <span className="category-bar-time">{minutesToHours(cat.total)}</span>
                  </div>
                  <div className="progress-bar-bg">
                    <div
                      className="progress-bar-fill"
                      style={{
                        width: `${(cat.total / maxTotal) * 100}%`,
                        backgroundColor: categoryConfig[cat.key].color
                      }}
                    />
                  </div>
                </div>
              ))}
          </div>
        )}

        <div className="entries-section">
          <h2>Today's Entries</h2>
          {todayEntries.length === 0 ? (
            <div className="screen-empty">
              <p>No screen time logged today</p>
              <p>Start tracking your app usage! 📱</p>
            </div>
          ) : (
            todayEntries.map(entry => (
              <div className="screen-entry-item" key={entry.id}>
                <div className="screen-entry-left">
                  <span className="screen-entry-emoji">
                    {categoryConfig[entry.category].emoji}
                  </span>
                  <div className="screen-entry-info">
                    <h3>{entry.app}</h3>
                    <p>{categoryConfig[entry.category].label} • {deviceEmoji[entry.device]} {entry.device} • {entry.time}</p>
                  </div>
                </div>
                <div className="screen-entry-right">
                  <span className="screen-entry-time">{minutesToHours(Number(entry.minutes))}</span>
                  <button className="screen-delete-btn" onClick={() => handleDelete(entry.id)}>🗑️</button>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  )
}

export default ScreenTimeLog