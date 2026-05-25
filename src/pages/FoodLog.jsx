import { useState, useEffect } from 'react'
import './FoodLog.css'

const mealEmoji = {
  breakfast: '🌅',
  lunch: '☀️',
  dinner: '🌙',
  snack: '🍎'
}

function FoodLog() {
  const [entries, setEntries] = useState([])
  const [form, setForm] = useState({
    name: '',
    meal: 'breakfast',
    calories: '',
    protein: '',
    carbs: '',
    fat: ''
  })
  const [search, setSearch] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('healthify-food')
    if (saved) setEntries(JSON.parse(saved))
  }, [])

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSearch(e) {
    const query = e.target.value
    setSearch(query)
    if (query.length < 2) {
      setSearchResults([])
      return
    }
    setSearching(true)
    try {
      const res = await fetch(
        `https://api.nal.usda.gov/fdc/v1/foods/search?query=${query}&pageSize=5&api_key=${import.meta.env.VITE_USDA_API_KEY}`
      )
      const data = await res.json()
      setSearchResults(data.foods || [])
    } catch (err) {
      console.error('Search failed', err)
    }
    setSearching(false)
  }

  function handleSelectFood(food) {
    const nutrients = food.foodNutrients
    const get = (name) => {
      const n = nutrients.find(n => n.nutrientName.includes(name))
      return n ? Math.round(n.value) : ''
    }
    setForm({
      ...form,
      name: food.description,
      calories: get('Energy'),
      protein: get('Protein'),
      carbs: get('Carbohydrate'),
      fat: get('Total lipid')
    })
    setSearch('')
    setSearchResults([])
  }

  function handleAdd() {
    if (!form.name || !form.calories) return
    const newEntry = {
      ...form,
      id: Date.now(),
      date: new Date().toLocaleDateString(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
    const updated = [newEntry, ...entries]
    setEntries(updated)
    localStorage.setItem('healthify-food', JSON.stringify(updated))
    setForm({ name: '', meal: 'breakfast', calories: '', protein: '', carbs: '', fat: '' })
  }

  function handleDelete(id) {
    const updated = entries.filter(entry => entry.id !== id)
    setEntries(updated)
    localStorage.setItem('healthify-food', JSON.stringify(updated))
  }

  const todayEntries = entries.filter(e => e.date === new Date().toLocaleDateString())
  const totalCalories = todayEntries.reduce((sum, e) => sum + Number(e.calories), 0)

  return (
    <div className="food-log">

      {/* Left Side - Form */}
      <div className="food-log-left">
        <h1>Food Log</h1>
        <p className="page-subtitle">Track what you eat every day</p>

        <div className="form-card">
          <h2>Add Food Entry</h2>

          {/* Search Food */}
          <div className="form-group" style={{ position: 'relative' }}>
            <label>Search Food</label>
            <input
              type="text"
              value={search}
              onChange={handleSearch}
              placeholder="e.g. Banana, Oatmeal..."
            />
            {searching && <p style={{ color: '#a0aec0', fontSize: '0.8rem' }}>Searching...</p>}
            {searchResults.length > 0 && (
              <div className="search-dropdown">
                {searchResults.map(food => (
                  <div
                    key={food.fdcId}
                    className="search-item"
                    onClick={() => handleSelectFood(food)}
                  >
                    <span className="search-item-name">{food.description}</span>
                    <span className="search-item-cal">
                      {Math.round(food.foodNutrients.find(n => n.nutrientName.includes('Energy'))?.value || 0)} kcal
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Food Name */}
          <div className="form-group">
            <label>Food Name (auto filled or type manually)</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Oatmeal"
            />
          </div>

          <div className="form-group">
            <label>Meal Type</label>
            <select name="meal" value={form.meal} onChange={handleChange}>
              <option value="breakfast">Breakfast</option>
              <option value="lunch">Lunch</option>
              <option value="dinner">Dinner</option>
              <option value="snack">Snack</option>
            </select>
          </div>

          <div className="form-group">
            <label>Calories</label>
            <input
              type="number"
              name="calories"
              value={form.calories}
              onChange={handleChange}
              placeholder="e.g. 350"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Protein (g)</label>
              <input
                type="number"
                name="protein"
                value={form.protein}
                onChange={handleChange}
                placeholder="12"
              />
            </div>
            <div className="form-group">
              <label>Carbs (g)</label>
              <input
                type="number"
                name="carbs"
                value={form.carbs}
                onChange={handleChange}
                placeholder="45"
              />
            </div>
            <div className="form-group">
              <label>Fat (g)</label>
              <input
                type="number"
                name="fat"
                value={form.fat}
                onChange={handleChange}
                placeholder="8"
              />
            </div>
          </div>

          <button className="add-btn" onClick={handleAdd}>+ Add Entry</button>
        </div>
      </div>

      {/* Right Side - Timeline */}
      <div className="food-log-right">
        <div className="timeline-header">
          <h2>Today's Journal</h2>
          {totalCalories > 0 && (
            <span className="calories-badge">🔥 {totalCalories} kcal today</span>
          )}
        </div>

        {todayEntries.length === 0 ? (
          <div className="empty-message">
            <p>No entries yet</p>
            <p>Add your first meal to start your journal!</p>
          </div>
        ) : (
          <div className="timeline">
            {todayEntries.map(entry => (
              <div className="timeline-item" key={entry.id}>
                <div className="timeline-dot">
                  {mealEmoji[entry.meal]}
                </div>
                <div className="timeline-content">
                  <div className="timeline-content-header">
                    <h3>{entry.name}</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span className="entry-calories">{entry.calories} kcal</span>
                      <button className="delete-btn" onClick={() => handleDelete(entry.id)}>🗑️</button>
                    </div>
                  </div>
                  <div className="timeline-meta">
                    <span className="meal-tag">{entry.meal}</span>
                    <div className="nutrition-tags">
                      {entry.protein && <span className="nutrition-tag">P: {entry.protein}g</span>}
                      {entry.carbs && <span className="nutrition-tag">C: {entry.carbs}g</span>}
                      {entry.fat && <span className="nutrition-tag">F: {entry.fat}g</span>}
                    </div>
                  </div>
                  <div className="timeline-time">{entry.time}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  )
}

export default FoodLog