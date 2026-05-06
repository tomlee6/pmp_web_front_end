import { useState } from 'react'
import { UserPlus, Utensils, Car, Send } from 'lucide-react'
import Header from '../../components/layout/Header'
import '../../styles/visitor.css'

const FOOD_GROUPS = [
  {
    label: 'Main Course',
    items: ['Chappati', 'Nan', 'Chicken Biriyani', 'Fried Rice', 'Sambar Rice', 'Mini Meals'],
  },
  {
    label: 'Side Dish',
    items: ['Gravy', 'Chicken Fry', 'Fish Fry'],
  },
  {
    label: 'Juice',
    items: ['Fresh Juice', 'Bottle Juice'],
  },
  {
    label: 'Snacks',
    items: ['Nuts', 'Chocolate', 'Biscuit', 'Others'],
  },
]

const TRAVEL_OPTIONS = [
  { value: 'cab', label: 'Cab', hint: 'Within city' },
  { value: 'local_supplier', label: 'Local Supplier Visit', hint: 'Within city' },
  { value: 'local_customer', label: 'Local Customer Visit', hint: 'Within city' },
  { value: 'car', label: 'Car', hint: 'Outside Chennai / Customer Pickup' },
  { value: 'bus', label: 'Bus', hint: 'Outside Chennai' },
  { value: 'flight', label: 'Flight', hint: 'Outside Chennai' },
]

export default function VisitorRequestPage() {
  const [visitorName, setVisitorName] = useState('')
  const [company, setCompany] = useState('')
  const [visitDate, setVisitDate] = useState('')
  const [food, setFood] = useState({})
  const [travel, setTravel] = useState('')
  const [travelNote, setTravelNote] = useState('')

  const onFoodPick = (group, item) => {
    setFood((prev) => ({
      ...prev,
      [group]: { item, qty: prev[group]?.qty || 1 },
    }))
  }

  const onFoodQty = (group, qty) => {
    setFood((prev) => ({
      ...prev,
      [group]: { item: prev[group]?.item || '', qty },
    }))
  }

  const onSubmit = (e) => {
    e.preventDefault()
    alert('Visitor request submitted to HR for approval. (UI only)')
  }

  return (
    <>
      <Header
        title="New Visitor Request"
        subtitle="Select food & travel arrangements — request will be routed to HR for approval"
      />
      <div className="admin-content">
        <form onSubmit={onSubmit}>
          {/* Visitor Details */}
          <div className="settings-section">
            <div className="settings-section-header">
              <h3><UserPlus size={16} style={{ verticalAlign: '-3px', marginRight: 6 }} />Visitor Details</h3>
            </div>
            <div className="visitor-grid">
              <label className="visitor-field">
                <span>Visitor Name</span>
                <input
                  type="text"
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  placeholder="e.g. Ravi Kumar"
                  required
                />
              </label>
              <label className="visitor-field">
                <span>Company / Organization</span>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. ABC Industries"
                />
              </label>
              <label className="visitor-field">
                <span>Visit Date</span>
                <input
                  type="date"
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  required
                />
              </label>
            </div>
          </div>

          {/* Food */}
          <div className="settings-section">
            <div className="settings-section-header">
              <h3><Utensils size={16} style={{ verticalAlign: '-3px', marginRight: 6 }} />Food Arrangement</h3>
            </div>
            <div className="food-groups">
              {FOOD_GROUPS.map((g) => {
                const picked = food[g.label]?.item || ''
                const qty = food[g.label]?.qty || 1
                return (
                  <div className="food-group" key={g.label}>
                    <div className="food-group-label">{g.label}</div>
                    <div className="radio-list">
                      {g.items.map((item) => (
                        <label key={item} className="radio-option">
                          <input
                            type="radio"
                            name={`food-${g.label}`}
                            value={item}
                            checked={picked === item}
                            onChange={() => onFoodPick(g.label, item)}
                          />
                          <span>{item}</span>
                        </label>
                      ))}
                    </div>
                    <div className="food-qty-row">
                      <label className="food-qty-label">Qty</label>
                      <input
                        type="number"
                        min="1"
                        value={qty}
                        onChange={(e) => onFoodQty(g.label, Math.max(1, Number(e.target.value) || 1))}
                        disabled={!picked}
                        className="food-qty-input"
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Travel */}
          <div className="settings-section">
            <div className="settings-section-header">
              <h3><Car size={16} style={{ verticalAlign: '-3px', marginRight: 6 }} />Travel Arrangement</h3>
            </div>
            <div className="radio-list travel-list">
              {TRAVEL_OPTIONS.map((t) => (
                <label key={t.value} className="radio-option travel-option">
                  <input
                    type="radio"
                    name="travel"
                    value={t.value}
                    checked={travel === t.value}
                    onChange={() => setTravel(t.value)}
                  />
                  <span className="travel-option-text">
                    <strong>{t.label}</strong>
                    <em>{t.hint}</em>
                  </span>
                </label>
              ))}
            </div>

            <label className="visitor-field" style={{ marginTop: 16 }}>
              <span>Travel Description / Notes</span>
              <textarea
                value={travelNote}
                onChange={(e) => setTravelNote(e.target.value)}
                rows={4}
                placeholder="Pickup location, drop point, time, vehicle preference, etc."
              />
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="reset" className="btn btn-outline" onClick={() => {
              setVisitorName(''); setCompany(''); setVisitDate('')
              setFood({}); setTravel(''); setTravelNote('')
            }}>
              Reset
            </button>
            <button type="submit" className="btn btn-primary">
              <Send size={14} /> Submit to HR
            </button>
          </div>
        </form>
      </div>
    </>
  )
}
