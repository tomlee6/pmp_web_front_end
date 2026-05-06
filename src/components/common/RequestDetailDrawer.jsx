import { useState } from 'react'
import Badge from './Badge'
import Toast from './Toast'

const MONTH_LABELS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

const fmtDate = (d) => {
  if (!d) return '—'
  const dt = new Date(d)
  if (isNaN(dt)) return d
  return `${String(dt.getDate()).padStart(2, '0')} ${MONTH_LABELS[dt.getMonth()]} ${dt.getFullYear()}`
}

function Step({ label, name, at, comments, done }) {
  return (
    <div style={{ display: 'flex', gap: 12, padding: '12px 0', borderBottom: '1px solid #EEF2F6' }}>
      <div style={{
        width: 28, height: 28, borderRadius: '50%',
        background: done ? '#2E7D32' : '#E0E0E0',
        color: done ? 'white' : '#757575',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 12, fontWeight: 700, flexShrink: 0,
      }}>{done ? '✓' : '·'}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 12, color: '#757575', fontWeight: 600 }}>{label}</div>
        <div style={{ fontSize: 14, color: '#212121' }}>{name || <span style={{ color: '#BDBDBD' }}>Pending</span>}</div>
        {at && <div style={{ fontSize: 12, color: '#9E9E9E' }}>{fmtDate(at)}</div>}
        {comments && <div style={{ fontSize: 12, color: '#616161', marginTop: 2, fontStyle: 'italic' }}>"{comments}"</div>}
      </div>
    </div>
  )
}

// Decide which action (if any) the current user should see based on
// request state. Returns null if nothing applies at this stage.
function resolveActionStage(request) {
  if (!request) return null
  const terminal = ['approved', 'rejected', 'cancelled', 'closed', 'issued']
  if (terminal.includes(request.status)) return null

  if (!request.l1_approved_at) return 'l1'
  if (request.requires_l2 && !request.l2_approved_at) return 'l2'
  if (!request.issued_at) return 'issue'
  return null
}

export default function RequestDetailDrawer({
  open,
  onClose,
  request,
  onApproveL1,
  onApproveL2,
  onIssue,
  onReject,
  accent = '#2E7D32',
}) {
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' })

  if (!open || !request) return null

  const items = request.items || []
  const showTravelBlock = !!request.travel_mode_label
  const itemsTextGroups = (() => {
    const map = new Map()
    for (const raw of (request.items_text || '').split(';')) {
      const line = raw.trim()
      if (!line) continue
      const colonIdx = line.indexOf(':')
      let category, value
      if (colonIdx === -1) {
        category = 'Other'
        value = line
      } else {
        category = line.slice(0, colonIdx).trim()
        value = line.slice(colonIdx + 1).trim()
      }
      // skip Travel here when the Travel block above is already rendering it
      if (showTravelBlock && category.toLowerCase() === 'travel') continue
      const arr = map.get(category) || []
      arr.push(value)
      map.set(category, arr)
    }
    return [...map.entries()]
  })()
  const stage = resolveActionStage(request)
  const approvedViaMobile = request.approved_via === 'mobile'

  const handlerMap = {
    l1: onApproveL1,
    l2: onApproveL2,
    issue: onIssue,
  }
  const approveHandler = handlerMap[stage]
  const canApprove = !!approveHandler && !approvedViaMobile
  const canReject = !!onReject && (stage === 'l1' || stage === 'l2') && !approvedViaMobile

  const approveLabel = stage === 'issue' ? 'Issue Material' : stage === 'l2' ? 'Approve (L2)' : 'Approve (L1)'

  const runAction = async (fn, toastMsg) => {
    if (!fn) return
    setBusy(true)
    try {
      await fn(request.id, comment)
      setToast({ visible: true, message: toastMsg, type: 'success' })
      setComment('')
      setTimeout(onClose, 400)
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

  const handleApprove = () => runAction(approveHandler, `${approveLabel} — done`)
  const handleReject = () => {
    if (!onReject) return
    runAction((tn, c) => onReject(tn, stage, c), 'Request rejected')
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1500 }} onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'absolute', top: 0, right: 0, bottom: 0,
          width: 'min(460px, 100%)', background: 'white',
          boxShadow: '-4px 0 24px rgba(0,0,0,0.18)',
          display: 'flex', flexDirection: 'column',
        }}
      >
        <div style={{ padding: '18px 22px', borderBottom: '1px solid #EEF2F6', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 12, color: '#9E9E9E' }}>Request</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#212121', display: 'flex', alignItems: 'center', gap: 8 }}>
              {request.ticket_number || '—'}
              {approvedViaMobile && (
                <span style={{
                  fontSize: 10, fontWeight: 700, letterSpacing: 0.5,
                  padding: '3px 8px', borderRadius: 10,
                  background: '#FFF3E0', color: '#E65100',
                }}>
                  ACTIONED ON MOBILE
                </span>
              )}
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', fontSize: 22, cursor: 'pointer', color: '#757575' }}>×</button>
        </div>

        <div style={{ padding: '18px 22px', overflowY: 'auto', flex: 1 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
            {request.category_name && (
              <div>
                <div style={{ fontSize: 11, color: '#9E9E9E', fontWeight: 600 }}>CATEGORY</div>
                <div style={{ fontSize: 13, color: '#212121' }}>{request.category_name}</div>
              </div>
            )}
            <div>
              <div style={{ fontSize: 11, color: '#9E9E9E', fontWeight: 600 }}>STATUS</div>
              <div><Badge status={request.status} /></div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: '#9E9E9E', fontWeight: 600 }}>DEPARTMENT</div>
              <div style={{ fontSize: 13, color: '#212121' }}>{request.department_name || '—'}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: '#9E9E9E', fontWeight: 600 }}>RAISED ON</div>
              <div style={{ fontSize: 13, color: '#212121' }}>{fmtDate(request.created_at)}</div>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <div style={{ fontSize: 11, color: '#9E9E9E', fontWeight: 600 }}>REQUESTED BY</div>
              <div style={{ fontSize: 13, color: '#212121' }}>{request.requester_name || '—'}</div>
            </div>
          </div>

          {request.travel_mode_label && (
            <div style={{
              padding: '10px 12px',
              border: '1px solid #E3F2FD',
              background: '#F5FAFF',
              borderRadius: 8,
              marginBottom: 16,
            }}>
              <div style={{ fontSize: 11, color: '#1565C0', fontWeight: 700, letterSpacing: 0.5 }}>TRAVEL</div>
              <div style={{ fontSize: 13, color: '#212121', marginTop: 4 }}>
                {request.travel_mode_label}
                {request.travel_purpose_label ? ` — ${request.travel_purpose_label}` : ''}
              </div>
            </div>
          )}

          <h4 style={{ fontSize: 13, fontWeight: 700, color: '#424242', margin: '16px 0 8px' }}>Items</h4>
          {items.length > 0 ? (
            <table style={{ width: '100%', fontSize: 13, borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ textAlign: 'left', color: '#757575', fontSize: 11 }}>
                  <th style={{ padding: '6px 0' }}>Item</th>
                  <th style={{ padding: '6px 0', textAlign: 'right' }}>Req</th>
                  <th style={{ padding: '6px 0', textAlign: 'right' }}>Issued</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it, i) => (
                  <tr key={i} style={{ borderTop: '1px solid #F5F5F5' }}>
                    <td style={{ padding: '6px 0' }}>{it.item_name}</td>
                    <td style={{ padding: '6px 0', textAlign: 'right' }}>{it.requested_qty ?? '—'}</td>
                    <td style={{ padding: '6px 0', textAlign: 'right' }}>{it.issued_qty ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : itemsTextGroups.length > 0 ? (
            <div>
              {itemsTextGroups.map(([category, values]) => (
                <div key={category} style={{ marginBottom: 14 }}>
                  <div style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#1565C0',
                    letterSpacing: 0.5,
                    textTransform: 'uppercase',
                    marginBottom: 4,
                  }}>{category}</div>
                  {values.map((v, i) => (
                    <div key={i} style={{
                      fontSize: 13,
                      color: '#212121',
                      padding: '2px 0',
                      paddingLeft: 14,
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 6,
                    }}>
                      <span style={{ color: '#9E9E9E', flexShrink: 0 }}>→</span>
                      <span>{v}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: 13, color: '#9E9E9E' }}>No items recorded.</div>
          )}

          <h4 style={{ fontSize: 13, fontWeight: 700, color: '#424242', margin: '20px 0 4px' }}>Approval Trail</h4>
          <Step
            label="APPROVER 1 (L1)"
            name={request.l1_approver_name}
            at={request.l1_approved_at}
            comments={request.l1_comments}
            done={!!request.l1_approved_at}
          />
          {request.requires_l2 && (
            <Step
              label="APPROVER 2 (L2)"
              name={request.l2_approver_name}
              at={request.l2_approved_at}
              comments={request.l2_comments}
              done={!!request.l2_approved_at}
            />
          )}
          {!!onIssue && (
            <Step
              label="ISSUED BY (Receiver)"
              name={request.issuer_name}
              at={request.issued_at}
              comments={request.issuance_comments}
              done={!!request.issued_at}
            />
          )}
        </div>

        {(canApprove || canReject) ? (
          <div style={{ padding: '14px 22px', borderTop: '1px solid #EEF2F6', background: '#FAFBFC' }}>
            <label style={{ display: 'block', fontSize: 11, color: '#757575', fontWeight: 600, marginBottom: 4 }}>
              Comments (optional)
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={2}
              placeholder="Add a note for this action…"
              style={{
                width: '100%', padding: '8px 10px', fontSize: 13,
                border: '1px solid #E0E0E0', borderRadius: 6, resize: 'vertical',
                fontFamily: 'inherit', marginBottom: 10,
              }}
            />
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              {canReject && (
                <button
                  className="btn btn-outline"
                  onClick={handleReject}
                  disabled={busy}
                  style={{ color: '#C62828', borderColor: '#E57373' }}
                >
                  Reject
                </button>
              )}
              {canApprove && (
                <button
                  className="btn btn-primary"
                  onClick={handleApprove}
                  disabled={busy}
                  style={{ background: accent }}
                >
                  {busy ? 'Working…' : approveLabel}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div style={{ padding: '14px 22px', borderTop: '1px solid #EEF2F6', background: '#FAFBFC', fontSize: 12, color: '#757575' }}>
            {request.status && ['issued','rejected','cancelled','closed'].includes(request.status)
              ? <>No actions available — this request is <strong>{request.status}</strong>.</>
              : <>No actions available for this request.</>}
          </div>
        )}
      </div>

      <Toast
        message={toast.message}
        type={toast.type}
        visible={toast.visible}
        onClose={() => setToast({ ...toast, visible: false })}
      />
    </div>
  )
}
