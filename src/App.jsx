import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import AppRouter from './router/AppRouter'
import { useEffect, useState } from 'react'
import { socketService } from './services/socketService'
import Toast from './components/common/Toast'

function App() {
  const [notification, setNotification] = useState({ visible: false, message: '' })

  useEffect(() => {
    const handleNotification = (data) => {
      setNotification({
        visible: true,
        message: data.title ? `${data.title}: ${data.message}` : data.message
      })
    }

    socketService.on('new_notification', handleNotification)

    return () => {
      socketService.off('new_notification', handleNotification)
    }
  }, [])
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRouter />
        <Toast 
          visible={notification.visible} 
          message={notification.message} 
          type="success"
          onClose={() => setNotification({ ...notification, visible: false })} 
        />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
