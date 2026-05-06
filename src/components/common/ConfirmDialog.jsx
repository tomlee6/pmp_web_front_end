export default function ConfirmDialog({ open, message, onConfirm, onCancel }) {
  if (!open) return null

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
    }}>
      <div style={{
        background: 'white', borderRadius: 12, padding: '24px 28px',
        maxWidth: 400, width: '90%', boxShadow: '0 8px 32px rgba(0,0,0,0.2)'
      }}>
        <p style={{ fontSize: 14, marginBottom: 20 }}>{message}</p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <button onClick={onCancel} className="btn btn-outline">Cancel</button>
          <button onClick={onConfirm} className="btn btn-primary" style={{ background: '#C62828' }}>Delete</button>
        </div>
      </div>
    </div>
  )
}
