import { useState, useEffect } from 'react'
import Login from './components/Login'
import Header from './components/Header'
import Dashboard from './components/Dashboard'
import Activities from './components/Activities'
import Users from './components/Users'
import Profile from './components/Profile'
import ChangePassword from './components/ChangePassword'
import UserGuide from './components/UserGuide'
import './App.css'

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState('dashboard')
  const [pageParams, setPageParams] = useState({})

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('access_token')
    const userData = localStorage.getItem('user')
    
    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData)
        setUser(parsedUser)
      } catch (error) {
        console.error('Error parsing user data:', error)
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        localStorage.removeItem('user')
      }
    }
    
    setLoading(false)
  }, [])

  const handleLogin = (userData) => {
    setUser(userData)
    setCurrentPage('dashboard')
  }

  const handleLogout = () => {
    setUser(null)
    setCurrentPage('dashboard')
  }

  const handleNavigation = (page, params = {}) => {
    setCurrentPage(page)
    setPageParams(params)
  }

  const handleUpdateUser = (updatedUser) => {
    setUser(updatedUser)
  }

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'activities':
        return (
          <Activities 
            user={user} 
            onBack={() => setCurrentPage('dashboard')}
            initialFilter={pageParams.filter}
          />
        )
      case 'users':
        return (
          <Users 
            user={user} 
            onBack={() => setCurrentPage('dashboard')}
          />
        )
      case 'profile':
        return (
          <Profile 
            user={user} 
            onBack={() => setCurrentPage('dashboard')}
            onUpdateUser={handleUpdateUser}
          />
        )
      case 'change-password':
        return (
          <ChangePassword 
            onBack={() => setCurrentPage('dashboard')}
          />
        )
      case 'user-guide':
        return (
          <UserGuide 
            user={user}
            onBack={() => setCurrentPage('dashboard')}
          />
        )
      case 'dashboard':
      default:
        return <Dashboard user={user} onNavigate={handleNavigation} />
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex items-center space-x-2">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="text-gray-600">Loading...</span>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Login onLogin={handleLogin} />
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header 
        user={user} 
        onLogout={handleLogout} 
        onNavigate={handleNavigation}
      />
      <main>
        {renderCurrentPage()}
      </main>
    </div>
  )
}

export default App

