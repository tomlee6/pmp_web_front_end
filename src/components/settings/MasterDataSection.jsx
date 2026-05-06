import { useState } from 'react'
import { Download, Upload, Plus } from 'lucide-react'
import DataTable from '../common/DataTable'
import ConfirmDialog from '../common/ConfirmDialog'
import Toast from '../common/Toast'
import { getActionErrorMessage } from '../../api/errorMessage'
import '../../styles/forms.css'

export default function MasterDataSection({ title, data, columns, fields, color, sampleCsvUrl, onAdd, onEdit, onDelete, onBulkUpload }) {
  const [formData, setFormData] = useState({})
  const [adding, setAdding] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [editData, setEditData] = useState({})
  const [deleteItem, setDeleteItem] = useState(null)
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' })
  const [busy, setBusy] = useState(false)

  const showToast = (message, type = 'success') => {
    setToast({ visible: true, message, type })
  }

  const singular = title.slice(0, -1)

  const handleAdd = async () => {
    const hasValues = fields.some(f => formData[f.name]?.toString().trim())
    if (!hasValues || !onAdd || busy) return
    setBusy(true)
    try {
      await onAdd(formData)
      setFormData({})
      setAdding(false)
      showToast(`${singular} added`)
    } catch (err) {
      showToast(getActionErrorMessage(err, `Failed to add ${singular.toLowerCase()}.`), 'error')
    } finally {
      setBusy(false)
    }
  }

  const closeAdd = () => {
    setAdding(false)
    setFormData({})
  }

  const handleEdit = async () => {
    if (!onEdit || busy) return
    setBusy(true)
    try {
      await onEdit(editingItem.id, editData)
      setEditingItem(null)
      setEditData({})
      showToast(`${singular} updated`)
    } catch (err) {
      showToast(getActionErrorMessage(err, `Failed to update ${singular.toLowerCase()}.`), 'error')
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async () => {
    if (!onDelete || busy) return
    setBusy(true)
    try {
      await onDelete(deleteItem.id)
      setDeleteItem(null)
      showToast(`${singular} deleted`)
    } catch (err) {
      showToast(getActionErrorMessage(err, `Failed to delete ${singular.toLowerCase()}.`), 'error')
    } finally {
      setBusy(false)
    }
  }

  const handleFileUpload = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file || !onBulkUpload || busy) return
    setBusy(true)
    try {
      await onBulkUpload(file)
      showToast('CSV uploaded successfully')
    } catch (err) {
      showToast(getActionErrorMessage(err, 'CSV upload failed.'), 'error')
    } finally {
      setBusy(false)
    }
  }

  const tableColumns = [
    { key: '_index', label: '#', render: (_, __, idx) => idx + 1 },
    ...columns,
    {
      key: 'is_active', label: 'Status', render: (_, row) => {
        const active = row.is_active !== 0 && row.is_active !== false
        return <span className={`admin-badge ${active ? 'approved' : 'rejected'}`}>{active ? 'Active' : 'Inactive'}</span>
      }
    },
    {
      key: '_actions', label: 'Action', render: (_, row) => (
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn-text action-edit" style={{ color }} onClick={() => {
            setEditingItem(row)
            const active = row.is_active !== 0 && row.is_active !== false
            setEditData({ ...row, is_active: active ? '1' : '0' })
          }}>Edit</button>
          <button className="btn-text action-delete" onClick={() => setDeleteItem(row)}>Delete</button>
        </div>
      )
    },
  ]

  // Fix render to pass index
  const fixedColumns = tableColumns.map(col => {
    if (col.key === '_index') {
      return { ...col, render: (val, row) => data.indexOf(row) + 1 }
    }
    return col
  })

  return (
    <div className="settings-section">
      <div className="settings-section-header">
        <h3 style={{ color }}>{title}</h3>
        <div className="settings-section-actions">
          {sampleCsvUrl && (
            <a href={sampleCsvUrl} download className="sample-csv-link" style={{ color }}>
              <Download size={14} /> Sample CSV
            </a>
          )}
          <label className="csv-upload-label">
            <Upload size={14} /> Bulk Upload CSV
            <input type="file" accept=".csv" onChange={handleFileUpload} />
          </label>
          <button className="btn btn-primary" style={{ background: color }} onClick={() => setAdding(true)}>
            <Plus size={14} /> Add
          </button>
        </div>
      </div>

      {/* Add Modal */}
      {adding && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'white', borderRadius: 12, padding: '24px 28px', maxWidth: 450, width: '90%', boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}>
            <h3 style={{ marginBottom: 16, fontSize: 16 }}>Add {title.slice(0, -1)}</h3>
            {fields.map(field => (
              <div key={field.name} style={{ marginBottom: 12 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#757575', marginBottom: 4 }}>{field.placeholder}</label>
                {field.type === 'select' ? (
                  <select
                    value={formData[field.name] || ''}
                    onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #E0E0E0', borderRadius: 6, fontSize: 13 }}
                  >
                    <option value="">Select...</option>
                    {(field.options || []).map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    placeholder={field.placeholder}
                    value={formData[field.name] || ''}
                    onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #E0E0E0', borderRadius: 6, fontSize: 13 }}
                  />
                )}
              </div>
            ))}
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 16 }}>
              <button className="btn btn-outline" onClick={closeAdd}>Cancel</button>
              <button className="btn btn-primary" style={{ background: color }} onClick={handleAdd}>Save</button>
            </div>
          </div>
        </div>
      )}

      {/* Data Table */}
      <DataTable columns={fixedColumns} data={data} />

      {/* Edit Modal */}
      {editingItem && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'white', borderRadius: 12, padding: '24px 28px', maxWidth: 450, width: '90%', boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}>
            <h3 style={{ marginBottom: 16, fontSize: 16 }}>Edit {title.slice(0, -1)}</h3>
            {fields.map(field => (
              <div key={field.name} style={{ marginBottom: 12 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#757575', marginBottom: 4 }}>{field.placeholder}</label>
                {field.type === 'select' ? (
                  <select
                    value={editData[field.name] || ''}
                    onChange={(e) => setEditData({ ...editData, [field.name]: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #E0E0E0', borderRadius: 6, fontSize: 13 }}
                  >
                    <option value="">Select...</option>
                    {(field.options || []).map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={editData[field.name] || ''}
                    onChange={(e) => setEditData({ ...editData, [field.name]: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #E0E0E0', borderRadius: 6, fontSize: 13 }}
                  />
                )}
              </div>
            ))}
            <div style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#757575', marginBottom: 4 }}>Status</label>
              <select
                value={editData.is_active ?? '1'}
                onChange={(e) => setEditData({ ...editData, is_active: e.target.value })}
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #E0E0E0', borderRadius: 6, fontSize: 13 }}
              >
                <option value="1">Active</option>
                <option value="0">Inactive</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 16 }}>
              <button className="btn btn-outline" onClick={() => setEditingItem(null)}>Cancel</button>
              <button className="btn btn-primary" style={{ background: color }} onClick={handleEdit}>Save</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!deleteItem}
        message={`Are you sure you want to delete this item?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteItem(null)}
      />

      {/* Toast */}
      <Toast
        message={toast.message}
        type={toast.type}
        visible={toast.visible}
        onClose={() => setToast({ ...toast, visible: false })}
      />
    </div>
  )
}
