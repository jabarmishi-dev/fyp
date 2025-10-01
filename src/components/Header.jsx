import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Bell, User, Settings, LogOut, ChevronDown, Key, BookOpen, RefreshCw } from 'lucide-react'

const Header = ({ user, onLogout, onNavigate }) => {
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [notificationLoading, setNotificationLoading] = useState(false)
  const [notificationError, setNotificationError] = useState('')

  useEffect(() => {
    fetchNotifications()
    // Set up periodic refresh for notifications
    const interval = setInterval(fetchNotifications, 30000) // Refresh every 30 seconds
    return () => clearInterval(interval)
  }, [])

  const fetchNotifications = async () => {
    try {
      setNotificationLoading(true)
      setNotificationError('')
      const token = localStorage.getItem('access_token')
      const response = await fetch('https://8000-itk9c2s4f744y77klzjas-9ea9520d.manusvm.computer/api/v1/notification/', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        if (data.status && data.data) {
          const notificationData = data.data.data || data.data || []
          setNotifications(notificationData)
          const unread = notificationData.filter(n => !n.is_read).length
          setUnreadCount(unread)
        } else {
          setNotificationError(data.message || 'Failed to fetch notifications')
        }
      } else {
        const errorData = await response.json()
        setNotificationError(errorData.message || 'Failed to fetch notifications')
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error)
      setNotificationError('Network error occurred')
    } finally {
      setNotificationLoading(false)
    }
  }

  const markAsRead = async (notificationId) => {
    try {
      const token = localStorage.getItem('access_token')
      const response = await fetch(`https://8000-itk9c2s4f744y77klzjas-9ea9520d.manusvm.computer/api/v1/notification/?notification_id=${notificationId}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })
      
      if (response.ok) {
        // Update local state immediately for better UX
        setNotifications(prev => 
          prev.map(n => 
            n.notification_id === notificationId 
              ? { ...n, is_read: true }
              : n
          )
        )
        setUnreadCount(prev => Math.max(0, prev - 1))
      } else {
        console.error('Failed to mark notification as read')
      }
    } catch (error) {
      console.error('Failed to mark notification as read:', error)
    }
  }

  const handleNotificationClick = (notification) => {
    // Mark as read first
    if (!notification.is_read) {
      markAsRead(notification.notification_id)
    }
    
    // Handle notification redirection based on message content
    const message = notification.message.toLowerCase()
    
    if (message.includes('activity') || message.includes('deadline') || message.includes('task')) {
      // Navigate to activities page with appropriate filter
      let filter = 'all'
      
      if (message.includes('pending')) {
        filter = 'pending'
      } else if (message.includes('overdue')) {
        filter = 'overdue'
      } else if (message.includes('completed')) {
        filter = 'completed'
      }
      
      if (onNavigate) {
        onNavigate('activities', { filter })
      }
    } else if (message.includes('user') && user?.role_id?.role_name === 'ADMIN') {
      // Navigate to users page for admin users
      if (onNavigate) {
        onNavigate('users')
      }
    }
  }

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('access_token')
      await fetch('https://8000-itk9c2s4f744y77klzjas-9ea9520d.manusvm.computer/api/v1/auth/logout/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('user')
      onLogout()
    }
  }

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getNotificationIcon = (message) => {
    const lowerMessage = message.toLowerCase()
    if (lowerMessage.includes('deadline') || lowerMessage.includes('overdue')) {
      return '⏰'
    } else if (lowerMessage.includes('completed')) {
      return '✅'
    } else if (lowerMessage.includes('pending')) {
      return '⏳'
    } else if (lowerMessage.includes('activity')) {
      return '📋'
    }
    return '🔔'
  }

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h1 className="text-2xl font-bold text-gray-900">Course Activity System</h1>
        </div>

        <div className="flex items-center space-x-4">
          {/* Notifications */}
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="sm" className="relative">
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <Badge 
                    variant="destructive" 
                    className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
                  >
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </Badge>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="end">
              <div className="p-4 border-b">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">Notifications</h3>
                    <p className="text-sm text-gray-600">{unreadCount} unread</p>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={fetchNotifications}
                    disabled={notificationLoading}
                  >
                    <RefreshCw className={`h-4 w-4 ${notificationLoading ? 'animate-spin' : ''}`} />
                  </Button>
                </div>
              </div>
              
              {notificationError && (
                <div className="p-4">
                  <Alert variant="destructive">
                    <AlertDescription className="text-sm">{notificationError}</AlertDescription>
                  </Alert>
                </div>
              )}
              
              <ScrollArea className="h-80">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-gray-500">
                    {notificationLoading ? 'Loading notifications...' : 'No notifications'}
                  </div>
                ) : (
                  <div className="divide-y">
                    {notifications.map((notification) => (
                      <div
                        key={notification.notification_id}
                        className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors ${
                          !notification.is_read ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                        }`}
                        onClick={() => handleNotificationClick(notification)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <span className="text-lg">{getNotificationIcon(notification.message)}</span>
                              <p className="text-sm font-medium text-gray-900 line-clamp-2">
                                {notification.message}
                              </p>
                            </div>
                            <p className="text-xs text-gray-500">
                              {formatDate(notification.created_at)}
                            </p>
                          </div>
                          {!notification.is_read && (
                            <div className="w-2 h-2 bg-blue-600 rounded-full ml-2 mt-1 flex-shrink-0"></div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
              
              {notifications.length > 0 && (
                <div className="p-3 border-t bg-gray-50">
                  <p className="text-xs text-gray-600 text-center">
                    Click on notifications to view related content
                  </p>
                </div>
              )}
            </PopoverContent>
          </Popover>

          {/* Profile Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center space-x-2 hover:bg-gray-100">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user?.avatar} />
                  <AvatarFallback className="bg-blue-600 text-white text-sm">
                    {getInitials(user?.name || 'User')}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                  <p className="text-xs text-gray-500">{user?.role_id?.role_name || 'User'}</p>
                </div>
                <ChevronDown className="h-4 w-4 text-gray-500" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium">{user?.name}</p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                className="cursor-pointer"
                onClick={() => onNavigate && onNavigate('profile')}
              >
                <User className="mr-2 h-4 w-4" />
                <span>Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem 
                className="cursor-pointer"
                onClick={() => onNavigate && onNavigate('change-password')}
              >
                <Key className="mr-2 h-4 w-4" />
                <span>Change Password</span>
              </DropdownMenuItem>
              <DropdownMenuItem 
                className="cursor-pointer"
                onClick={() => onNavigate && onNavigate('user-guide')}
              >
                <BookOpen className="mr-2 h-4 w-4" />
                <span>User Guide</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                className="cursor-pointer text-red-600 focus:text-red-600"
                onClick={handleLogout}
              >
                <LogOut className="mr-2 h-4 w-4" />
                <span>Logout</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}

export default Header

