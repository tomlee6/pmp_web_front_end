import { useState } from 'react'
import Toast from './Toast'

// Same status-derivation as RequestDetailDrawer so row + drawer stay in sync.
function resolveStage(request) {
  if (!request) return null
  const terminal = ['approved', 'rejected', 'cancelled', 'closed', 'issued']
  if (terminal.includes(request.status)) return null
  if (!request.l1_approved_at) return 'l1'
  if (request.requires_l2 && !request.l2_approved_at) return 'l2'
  if (!request.issued_at) return 'issue'
  return null
}

const btn = {
  base: {
    padding: '4px 10px', fontSize: 12, fontWeight: 600,
    border: '1px solid transparent', borderRadius: 6,
    cursor: 'pointer', lineHeight: 1,
  },
  approve: (accent) => ({ background: accent, color: 'white', borderColor: accent }),
  reject: { background: 'white', color: '#C62828', borderColor: '#E57373' },
  view: (accent) => ({ background: 'transparent', color: accent, borderColor: 'transparent' }),
}

export default function RowActions({
  request,
  accent = '#2E7D32',
  onView,
  onApproveL1,
  onApproveL2,
  onIssue,
  onReject,
}) {
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' })

  const stage = resolveStage(request)

  const approveHandler = {
    l1: onApproveL1,
    l2: onApproveL2,
    issue: onIssue,
  }[stage]

  const approveLabel = stage === 'issue' ? 'Issue' : stage === 'l2' ? 'Approve L2' : 'Approve'

  const run = async (fn, msg) => {
    if (!fn || busy) return
    setBusy(true)
    try {
      await fn(request.id, '')
      setToast({ visible: true, message: msg, type: 'success' })
    } catch (err) {
      let message = 'Action failed.'
      if (!err.response) {
        message = 'Cannot reach the server. Check your connection.'
      } else {
        const status = err.response.status
        const apiMsg = err.response.data?.message
        if (status === 403) message = "You don't have permission to perform this action."
        else if (status === 404) message = apiMsg || 'Request not found or not in the right state.'
        else if (status >= 500) message = 'Server error. Please try again.'
        else if (apiMsg) message = apiMsg
      }
      setToast({ visible: true, message, type: 'error' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
        {approveHandler && (
          <button
            style={{ ...btn.base, ...btn.approve(accent), opacity: busy ? 0.6 : 1 }}
            disabled={busy}
            onClick={(e) => { e.stopPropagation(); run(approveHandler, `${approveLabel} — done`) }}
          >
            {approveLabel}
          </button>
        )}
        {stage && stage !== 'issue' && onReject && (
          <button
            style={{ ...btn.base, ...btn.reject, opacity: busy ? 0.6 : 1 }}
            disabled={busy}
            onClick={(e) => { e.stopPropagation(); run((id) => onReject(id, stage, ''), 'Rejected') }}
          >
            Reject
          </button>
        )}
        {onView && (
          <button
            style={{ ...btn.base, ...btn.view(accent) }}
            onClick={(e) => { e.stopPropagation(); onView(request) }}
          >
            View
          </button>
        )}
      </div>
      <Toast
        message={toast.message}
        type={toast.type}
        visible={toast.visible}
        onClose={() => setToast({ ...toast, visible: false })}
      />
    </>
  )
}
