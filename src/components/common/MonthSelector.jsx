import '../../styles/forms.css'

const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December']

function getLastSixMonths() {
  const months = []
  const now = new Date()
  for (let i = 0; i < 6; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    months.push({
      value: `${d.getFullYear()}-${d.getMonth() + 1}`,
      label: `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`,
      month: d.getMonth() + 1,
      year: d.getFullYear(),
    })
  }
  return months
}

export default function MonthSelector({ month, year, onChange }) {
  const options = getLastSixMonths()
  const currentValue = `${year}-${month}`

  return (
    <select
      className="month-select"
      value={currentValue}
      onChange={(e) => {
        const [y, m] = e.target.value.split('-')
        onChange(parseInt(m), parseInt(y))
      }}
    >
      {options.map(opt => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  )
}
