import { useState, useEffect } from 'react'
import './Dashboard.css'

const motivationMessages = {
  excellent: ["Outstanding! You're crushing your health goals today! ", "You're on fire! Keep this momentum going! 🔥"],
  good: ["Great job today! You're making solid progress! ", "Keep it up! You're doing really well! "],
  average: ["Not bad! A little more effort and you'll be great! ", "You're on the right track, keep pushing! "],
  poor: ["Every journey starts somewhere. Let's make tomorrow better! ", "Small steps lead to big changes. You've got this! 💫"]
}

function getGrade(score) {
  if (score >= 85) return { grade: 'A', color: '#68d391' }
  if (score >= 70) return { grade: 'B', color: '#63b3ed' }
  if (score >= 50) return { grade: 'C', color: '#fbd38d' }
  if (score >= 30) return { grade: 'D', color: '#fc8181' }
  return { grade: 'F', color: '#fc8181' }
}

function getMotivation(score) {
  if (score >= 85) return motivationMessages.excellent
  if (score >= 70) return motivationMessages.good
  if (score >= 50) return motivationMessages.average
  return motivationMessages.poor
}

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
  if (diff < 0.5) return 100
  if (diff < 1) return 80
  if (diff < 1.5) return 60
  if (diff < 2) return 40
  return 20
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

function CircularGauge({ score, color }) {
  const radius = 80
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference

  return (
    <svg className="gauge-svg" width="200" height="200" viewBox="0 0 200 200">
      <circle className="gauge-bg" cx="100" cy="100" r={radius} />
      <circle
        className="gauge-fill"
        cx="100"
        cy="100"
        r={radius}
        stroke={color}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
      />
    </svg>
  )
}

function Dashboard() {
  const [data, setData] = useState({
    food: [],
    sleep: [],
    exercise: [],
    screentime: [],
    profile: {}
  })

  useEffect(() => {
    const today = new Date().toLocaleDateString()
    const food = JSON.parse(localStorage.getItem('healthify-food') || '[]')
      .filter(e => e.date === today)
    const sleep = JSON.parse(localStorage.getItem('healthify-sleep') || '[]')
      .filter(e => e.date === today)
    const exercise = JSON.parse(localStorage.getItem('healthify-exercise') || '[]')
      .filter(e => e.date === today)
    const screentime = JSON.parse(localStorage.getItem('healthify-screentime') || '[]')
      .filter(e => e.date === today)
    const profile = JSON.parse(localStorage.getItem('healthify-profile') || '{}')
    setData({ food, sleep, exercise, screentime, profile })
  }, [])

  const foodScore = calcFoodScore(data.food, data.profile)
  const sleepScore = calcSleepScore(data.sleep, data.profile)
  const exerciseScore = calcExerciseScore(data.exercise)
  const screenScore = calcScreenScore(data.screentime, data.profile)

  const hasAnyData = data.food.length > 0 || data.sleep.length > 0 ||
    data.exercise.length > 0 || data.screentime.length > 0

  const overallScore = hasAnyData
    ? Math.round((foodScore + sleepScore + exerciseScore + screenScore) / 4)
    : 0

  const { grade, color } = getGrade(overallScore)
  const messages = getMotivation(overallScore)
  const message = messages[Math.floor(Math.random() * messages.length)]

  const breakdown = [
    { name: 'Nutrition', emoji: '🥗', score: foodScore, color: '#68d391' },
    { name: 'Sleep', emoji: '😴', score: sleepScore, color: '#a78bfa' },
    { name: 'Exercise', emoji: '🏃', score: exerciseScore, color: '#63b3ed' },
    { name: 'Screen Time', emoji: '📱', score: screenScore, color: '#fbd38d' }
  ]

  const totalCalories = data.food.reduce((sum, e) => sum + Number(e.calories), 0)
  const sleepHours = data.sleep.length > 0 ? data.sleep[0].duration.total.toFixed(1) : 0
  const exerciseMins = data.exercise.reduce((sum, e) => sum + Number(e.duration), 0)
  const screenMins = data.screentime.reduce((sum, e) => sum + Number(e.minutes), 0)

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>👋 {data.profile.name ? `Hello, ${data.profile.name}!` : 'Welcome to Healthify!'}</h1>
        <p>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>

      {!hasAnyData && (
        <div className="no-data-banner">
          <p>📊 No data logged today yet!</p>
          <span>Start logging your food, sleep, exercise and screen time to see your health score.</span>
        </div>
      )}

      <div className="score-section">
        <div className="gauge-container">
          <div className="gauge-wrapper">
            <CircularGauge score={overallScore} color={color} />
            <div className="gauge-text">
              <div className="gauge-score">{overallScore}</div>
              <div className="gauge-label">Health Score</div>
            </div>
          </div>
          <span className="gauge-grade" style={{ backgroundColor: color }}>
            Grade {grade}
          </span>
        </div>

        <div className="score-breakdown">
          <h2>Today's Breakdown</h2>
          {breakdown.map(item => (
            <div className="breakdown-item" key={item.name}>
              <span className="breakdown-emoji">{item.emoji}</span>
              <div className="breakdown-info">
                <div className="breakdown-header">
                  <span className="breakdown-name">{item.name}</span>
                  <span className="breakdown-score">{item.score}/100</span>
                </div>
                <div className="breakdown-bar-bg">
                  <div
                    className="breakdown-bar-fill"
                    style={{ width: `${item.score}%`, backgroundColor: item.color }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {hasAnyData && (
        <div className="motivation-card">
          <p>💬 {message}</p>
          <span>Based on your activity today</span>
        </div>
      )}

      <div className="quick-stats">
        <div className="quick-stat-card">
          <span className="stat-emoji">🥗</span>
          <span className="stat-value">{totalCalories}</span>
          <span className="stat-label">Calories Today</span>
          <span className="stat-note">{data.food.length} meals logged</span>
        </div>
        <div className="quick-stat-card">
          <span className="stat-emoji">😴</span>
          <span className="stat-value">{sleepHours}h</span>
          <span className="stat-label">Sleep Last Night</span>
          <span className="stat-note">{data.sleep.length > 0 ? `Quality: ${['Terrible','Poor','Okay','Good','Excellent'][data.sleep[0].quality - 1]}` : 'Not logged'}</span>
        </div>
        <div className="quick-stat-card">
          <span className="stat-emoji">🏃</span>
          <span className="stat-value">{exerciseMins}m</span>
          <span className="stat-label">Exercise Today</span>
          <span className="stat-note">{data.exercise.length} workouts logged</span>
        </div>
        <div className="quick-stat-card">
          <span className="stat-emoji">📱</span>
          <span className="stat-value">{Math.floor(screenMins / 60)}h {screenMins % 60}m</span>
          <span className="stat-label">Screen Time</span>
          <span className="stat-note">{data.screentime.length} apps logged</span>
        </div>
      </div>
    </div>
  )
}

export default Dashboard