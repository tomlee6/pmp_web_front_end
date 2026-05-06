
import { createContext, useState, useEffect } from 'react'
import { login as loginApi, getProfile } from '../api/auth'
import { socketService } from '../services/socketService'

export const AuthContext = createContext(null)



export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // For UI development, auto-login with demo user
    if (token) {
     getProfile().then((response) =>{
      setUser(response.data.data)
      socketService.connect(token)
     })
     .catch(()=>{logout()})
     .finally(() => setIsLoading(false))
    }else{
      setIsLoading(false)
    }
  }, [token])

  const login = async (email, password) => {
      const response = await loginApi(email, password)
      const newToken = response.data.data.token
      localStorage.setItem('token', newToken)
      setToken(newToken)

      const profileResponse = await getProfile()
      const userData = profileResponse.data.data
      setUser(userData)
      return userData

  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
    socketService.disconnect()
  }

  const value = {
    user,
    token,
    permissions: user?.permissions || {},
    roles: user?.roles || [],
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
