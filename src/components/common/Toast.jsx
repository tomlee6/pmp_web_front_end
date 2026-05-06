import { useEffect } from 'react'

export default function Toast({ message, type = 'success', visible, onClose }) {
  useEffect(() => {
    if (visible) {
      const timer = setTimeout(onClose, 3000)
      return () => clearTimeout(timer)
    }
  }, [visible, onClose])

  if (!visible) return null

  const bgColor = type === 'success' ? '#2E7D32' : '#C62828'

  return (
    <div style={{
      position: 'fixed', top: 20, right: 20, zIndex: 2000,
      background: bgColor, color: 'white',
      padding: '12px 20px', borderRadius: 8,
      fontSize: 13, fontWeight: 600,
      boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
      animation: 'slideIn 0.3s ease',
    }}>
      {message}
      <style>{`@keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }`}</style>
    </div>
  )
}
