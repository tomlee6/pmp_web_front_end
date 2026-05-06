import * as XLSX from 'xlsx'
import '../../styles/forms.css'

export default function ExcelButton({ rows, columns, filename, sheetName = 'Sheet1' }) {
  const disabled = !rows || rows.length === 0

  const handleExport = () => {
    if (disabled) return
    const headers = columns.map(c => c.label)
    const data = rows.map(row => {
      const out = {}
      columns.forEach(col => {
        const val = col.value ? col.value(row) : row[col.key]
        out[col.label] = val == null ? '' : val
      })
      return out
    })
    const ws = XLSX.utils.json_to_sheet(data, { header: headers })
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, sheetName)
    XLSX.writeFile(wb, `${filename}.xlsx`)
  }

  return (
    <button
      className="btn-pdf no-print"
      onClick={handleExport}
      disabled={disabled}
      title={disabled ? 'No data to export' : 'Download as Excel'}
    >
      Download Excel
    </button>
  )
}
