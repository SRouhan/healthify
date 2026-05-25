import { useState, useEffect } from 'react'
import './Analysis.css'

function calcFoodScore(entries, profile) {
  if (entries.length === 0) return 0
  const totalCalories = entries.reduce((sum, e) => sum + Number(e.calories), 0)
  const ideal = profile.gender === 'female' ? 2000 : 2500
  const diff = Math.abs(totalCalories - ideal)
  if (diff < 200) return 100
  if (diff < 400) return 80
  if (diff < 600) return 60
  if (diff < 800) return 40
  return 20
}

function calcSleepScore(entries, profile) {
  if (entries.length === 0) return 0
  const latest = entries[0]
  const hours = latest.duration.total
  const target = Number(profile.targetSleep) || 8
  const diff = Math.abs(hours - target)
  if (diff === 0) return 100
  if (diff <= 1) return 90
  if (diff <= 2) return 70
  if (diff <= 3) return 50
  if (diff <= 4) return 30
  return 10
}

function calcExerciseScore(entries) {
  if (entries.length === 0) return 0
  const totalMins = entries.reduce((sum, e) => sum + Number(e.duration), 0)
  if (totalMins >= 60) return 100
  if (totalMins >= 45) return 85
  if (totalMins >= 30) return 70
  if (totalMins >= 15) return 50
  return 30
}

function calcScreenScore(entries, profile) {
  if (entries.length === 0) return 100
  const totalMins = entries.reduce((sum, e) => sum + Number(e.minutes), 0)
  const maxMins = (Number(profile.maxScreenTime) || 4) * 60
  const ratio = totalMins / maxMins
  if (ratio <= 0.5) return 100
  if (ratio <= 0.75) return 80
  if (ratio <= 1) return 60
  if (ratio <= 1.25) return 40
  return 20
}

function getScoreColor(score) {
  if (score >= 85) return '#68d391'
  if (score >= 70) return '#63b3ed'
  if (score >= 50) return '#fbd38d'
  return '#fc8181'
}

function getScoreLabel(score) {
  if (score >= 85) return 'Excellent'
  if (score >= 70) return 'Good'
  if (score >= 50) return 'Average'
  if (score > 0) return 'Poor'
  return 'No Data'
}

function getPast7Days() {
  const days = []
  for (let i = 6; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    days.push({
      date: date.toLocaleDateString(),
      label: i === 0 ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' })
    })
  }
  return days
}

function Analysis() {
  const [weekData, setWeekData] = useState([])
  const [profile, setProfile] = useState({})

  useEffect(() => {
    const prof = JSON.parse(localStorage.getItem('healthify-profile') || '{}')
    const allFood = JSON.parse(localStorage.getItem('healthify-food') || '[]')
    const allSleep = JSON.parse(localStorage.getItem('healthify-sleep') || '[]')
    const allExercise = JSON.parse(localStorage.getItem('healthify-exercise') || '[]')
    const allScreen = JSON.parse(localStorage.getItem('healthify-screentime') || '[]')

    const days = getPast7Days()
    const data = days.map(day => {
      const food = allFood.filter(e => e.date === day.date)
      const sleep = allSleep.filter(e => e.date === day.date)
      const exercise = allExercise.filter(e => e.date === day.date)
      const screen = allScreen.filter(e => e.date === day.date)

      const hasData = food.length > 0 || sleep.length > 0 ||
        exercise.length > 0 || screen.length > 0

      const foodScore = calcFoodScore(food, prof)
      const sleepScore = calcSleepScore(sleep, prof)
      const exerciseScore = calcExerciseScore(exercise)
      const screenScore = calcScreenScore(screen, prof)
      const overall = hasData
        ? Math.round((foodScore + sleepScore + exerciseScore + screenScore) / 4)
        : 0

      return {
        ...day,
        overall,
        foodScore,
        sleepScore,
        exerciseScore,
        screenScore,
        hasData
      }
    })

    setWeekData(data)
    setProfile(prof)
  }, [])

  const daysWithData = weekData.filter(d => d.hasData)
  const avgScore = daysWithData.length > 0
    ? Math.round(daysWithData.reduce((sum, d) => sum + d.overall, 0) / daysWithData.length)
    : 0
  const bestScore = daysWithData.length > 0
    ? Math.max(...daysWithData.map(d => d.overall))
    : 0
  const bestDay = weekData.find(d => d.overall === bestScore)

  const todayData = weekData.find(d => d.label === 'Today') || {}

  const categoryBreakdown = [
    { name: 'Nutrition', emoji: '🥗', score: todayData.foodScore || 0, color: '#68d391' },
    { name: 'Sleep', emoji: '😴', score: todayData.sleepScore || 0, color: '#a78bfa' },
    { name: 'Exercise', emoji: '🏃', score: todayData.exerciseScore || 0, color: '#63b3ed' },
    { name: 'Screen Time', emoji: '📱', score: todayData.screenScore || 0, color: '#fbd38d' }
  ]

  const maxScore = Math.max(...weekData.map(d => d.overall), 1)

  return (
    <div className="analysis">
      <div className="analysis-header">
        <h1>📊 Analysis</h1>
        <p>Your health trends over the past 7 days</p>
      </div>

      {/* Weekly Summary Stats */}
      <div className="analysis-card">
        <h2>Weekly Summary</h2>
        <p>Overview of your health this week</p>
        <div className="week-stats">
          <div className="week-stat">
            <div className="value">{avgScore}</div>
            <div className="label">Avg Score</div>
          </div>
          <div className="week-stat">
            <div className="value">{bestScore}</div>
            <div className="label">Best Score</div>
          </div>
          <div className="week-stat">
            <div className="value">{daysWithData.length}/7</div>
            <div className="label">Days Logged</div>
          </div>
          <div className="week-stat">
            <div className="value">{bestDay ? bestDay.label : '-'}</div>
            <div className="label">Best Day</div>
          </div>
        </div>
      </div>

      {/* 7 Day Score Chart */}
      <div className="analysis-card">
        <h2>📈 Health Score Trend</h2>
        <p>Your daily health score over the past 7 days</p>

        {daysWithData.length === 0 ? (
          <div className="no-data-message">
            <p>📊</p>
            <p>No data logged this week yet</p>
            <p>Start logging to see your trends!</p>
          </div>
        ) : (
          <>
            <div className="day-scores">
              {weekData.map(day => (
                <div className="day-score-item" key={day.date}>
                  <div className="day-bar-container">
                    <div
                      className="day-bar"
                      style={{
                        height: `${(day.overall / maxScore) * 100}%`,
                        backgroundColor: day.hasData
                          ? getScoreColor(day.overall)
                          : 'var(--border)'
                      }}
                    />
                  </div>
                  <span className="day-score-value">{day.overall || '-'}</span>
                  <span className="day-label">{day.label}</span>
                </div>
              ))}
            </div>

            <div className="trend-summary">
              <div className="trend-item">
                <div className="trend-value">{avgScore}</div>
                <div className="trend-label">Weekly Average</div>
              </div>
              <div className="trend-item">
                <div className="trend-value" style={{ color: getScoreColor(avgScore) }}>
                  {getScoreLabel(avgScore)}
                </div>
                <div className="trend-label">Overall Status</div>
              </div>
              <div className="trend-item">
                <div className="trend-value">{daysWithData.length}</div>
                <div className="trend-label">Active Days</div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Today's Category Breakdown */}
      <div className="analysis-card">
        <h2>Today's Category Scores</h2>
        <p>Detailed breakdown of each health category for today</p>
        <div className="category-breakdown">
          {categoryBreakdown.map(cat => (
            <div className="category-card" key={cat.name}>
              <h3>{cat.emoji} {cat.name}</h3>
              <div className="category-score-display">
                <span className="category-score-number" style={{ color: cat.color }}>
                  {cat.score}
                </span>
                <div className="category-score-info">
                  <div className="category-score-bar-bg">
                    <div
                      className="category-score-bar-fill"
                      style={{ width: `${cat.score}%`, backgroundColor: cat.color }}
                    />
                  </div>
                  <span className="category-score-label">{getScoreLabel(cat.score)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}

export default Analysis