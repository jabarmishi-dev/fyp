import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  Activity, 
  Users, 
  CheckCircle, 
  Clock, 
  TrendingUp, 
  Calendar,
  BarChart3,
  Target,
  Award,
  Filter,
  FileText,
  AlertCircle
} from 'lucide-react'

const Dashboard = ({ user, onNavigate }) => {
  const [dashboardData, setDashboardData] = useState(null)
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedDays, setSelectedDays] = useState('') // Empty string for lifetime

  const dateRangeOptions = [
    { value: '', label: 'Lifetime' },
    { value: '7', label: 'Last 7 days' },
    { value: '15', label: 'Last 15 days' },
    { value: '18', label: 'Last 18 days' },
    { value: '19', label: 'Last 19 days' }
  ]

  const fetchDashboardData = async (days = '') => {
    setLoading(true)
    setError('')
    
    try {
      const token = localStorage.getItem('access_token')
      const isAdmin = user?.role_id?.role_name === 'ADMIN'
      
      // Determine API endpoint based on user role
      const endpoint = isAdmin 
        ? '/api/v1/admin/dashboard/' 
        : '/api/v1/instructor/dashboard/'
      
      // Build URL with days parameter if provided
      const API_BASE_URL = 'https://8000-irmqwxsxx5al4a3tvuwpn-9ea9520d.manusvm.computer'
      const url = new URL(`${API_BASE_URL}${endpoint}`)
      if (days) {
        url.searchParams.append('days', days)
      }

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      const data = await response.json()

      if (response.ok && data.status) {
        setDashboardData(data.data)
      } else {
        setError(data.message || 'Failed to fetch dashboard data')
      }
    } catch (err) {
      setError('Network error. Please try again.')
      console.error('Dashboard fetch error:', err)
    }
  }

  const fetchActivities = async (days = '') => {
    try {
      const token = localStorage.getItem('access_token')
      const API_BASE_URL = 'https://8000-irmqwxsxx5al4a3tvuwpn-9ea9520d.manusvm.computer'
      const url = new URL(`${API_BASE_URL}/api/v1/instructor/activities/`)
      if (days) {
        url.searchParams.append('days', days)
      }

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setActivities(data.results || data.data || [])
      }
    } catch (error) {
      console.error('Failed to fetch activities:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData(selectedDays)
    fetchActivities(selectedDays)
  }, [selectedDays, user])

  const handleDateRangeChange = (value) => {
    setSelectedDays(value)
  }

  const getPerformanceColor = (level) => {
    switch (level) {
      case 'Excellent': return 'text-green-600 bg-green-50'
      case 'Very Good': return 'text-blue-600 bg-blue-50'
      case 'Good': return 'text-yellow-600 bg-yellow-50'
      case 'Average': return 'text-orange-600 bg-orange-50'
      case 'Poor': return 'text-red-600 bg-red-50'
      default: return 'text-gray-600 bg-gray-50'
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-100 text-green-800'
      case 'IN_PROGRESS':
        return 'bg-blue-100 text-blue-800'
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800'
      case 'OVERDUE':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'COMPLETED':
        return <CheckCircle className="h-4 w-4" />
      case 'IN_PROGRESS':
        return <Activity className="h-4 w-4" />
      case 'PENDING':
        return <Clock className="h-4 w-4" />
      case 'OVERDUE':
        return <AlertCircle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'No deadline'
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const formatDateRange = (range) => {
    if (!range) return 'All Time'
    return `${new Date(range.start_date).toLocaleDateString()} - ${new Date(range.end_date).toLocaleDateString()}`
  }

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-center w-full">Dashboard</h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-full"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">Dashboard</h1>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-600">{error}</p>
            <Button 
              onClick={() => fetchDashboardData(selectedDays)} 
              className="mt-2"
              variant="outline"
            >
              Retry
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const isAdmin = user?.role_id?.role_name === 'ADMIN'

  return (
    <div className="p-6 space-y-6">
      {/* Header with Date Range Filter */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">
            {isAdmin ? 'Admin Dashboard' : 'Dashboard'}
          </h2>
          <p className="text-gray-600">Welcome back, {user?.name}</p>
        </div>
        
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-gray-500" />
          <Select value={selectedDays} onValueChange={handleDateRangeChange}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select time range" />
            </SelectTrigger>
            <SelectContent>
              {dateRangeOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Date Range Display */}
      {dashboardData && (
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Calendar className="h-4 w-4" />
          <span>Showing data for: {formatDateRange(dashboardData.range)}</span>
        </div>
      )}

      {/* Main Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => onNavigate('activities')}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Activities</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData?.total_count || 0}</div>
            <p className="text-xs text-muted-foreground">
              All activities in selected period
            </p>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => onNavigate('activities', { filter: 'completed' })}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {dashboardData?.completed_count || 0}
            </div>
            <div className="flex items-center space-x-2">
              <Progress 
                value={dashboardData?.completed_percentage || 0} 
                className="flex-1 h-2"
              />
              <span className="text-xs text-muted-foreground">
                {dashboardData?.completed_percentage || 0}%
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => onNavigate('activities', { filter: 'pending' })}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {dashboardData?.pending_count || 0}
            </div>
            <div className="flex items-center space-x-2">
              <Progress 
                value={dashboardData?.pending_percentage || 0} 
                className="flex-1 h-2"
              />
              <span className="text-xs text-muted-foreground">
                {dashboardData?.pending_percentage || 0}%
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Performance</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Badge className={`text-sm ${getPerformanceColor(dashboardData?.performance_level)}`}>
              {dashboardData?.performance_level || 'N/A'}
            </Badge>
            <p className="text-xs text-muted-foreground mt-2">
              Based on completion rate
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Admin-specific Stats */}
      {isAdmin && dashboardData && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Instructors</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboardData.total_instructors_count}</div>
              <p className="text-xs text-muted-foreground">
                Registered in system
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Instructors</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {dashboardData.active_instructors_count}
              </div>
              <p className="text-xs text-muted-foreground">
                With activities in period
              </p>
            </CardContent>
          </Card>

          {dashboardData.most_active_instructor && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Top Performer</CardTitle>
                <Target className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-lg font-semibold text-blue-600">
                  {dashboardData.most_active_instructor.name}
                </div>
                <p className="text-xs text-muted-foreground">
                  {dashboardData.most_active_instructor.completed_activities} completed activities
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Recent Activities and Progress Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Activities</CardTitle>
            <CardDescription>Your latest course activities</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activities.slice(0, 5).map((activity) => (
                <div key={activity.activity_id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer"
                     onClick={() => onNavigate('activities')}>
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-full ${getStatusColor(activity.status)}`}>
                      {getStatusIcon(activity.status)}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{activity.activity_type}</p>
                      <p className="text-sm text-gray-600">Due: {formatDate(activity.deadline)}</p>
                    </div>
                  </div>
                  <Badge className={getStatusColor(activity.status)}>
                    {activity.status}
                  </Badge>
                </div>
              ))}
              {activities.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No activities found for selected period
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Completion Rate</CardTitle>
            <CardDescription>Overall progress</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-900">
                {dashboardData?.completed_percentage || 0}%
              </div>
              <p className="text-sm text-gray-600">Activities Completed</p>
            </div>
            <Progress value={dashboardData?.completed_percentage || 0} className="w-full" />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Completed</span>
                <span className="font-medium">{dashboardData?.completed_count || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Remaining</span>
                <span className="font-medium">{dashboardData?.pending_count || 0}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Activity Type Summary */}
      {dashboardData?.activity_summary && dashboardData.activity_summary.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Activity Type Summary
            </CardTitle>
            <CardDescription>
              Breakdown by activity type for {formatDateRange(dashboardData.range)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {dashboardData.activity_summary.map((activity) => (
                <div key={activity.type} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{activity.label}</h4>
                    <Badge variant="outline">{activity.total_count}</Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-green-600">Completed</span>
                      <span>{activity.completed_count} ({activity.completed_percentage}%)</span>
                    </div>
                    <Progress value={activity.completed_percentage} className="h-2" />
                    <div className="flex justify-between text-sm">
                      <span className="text-orange-600">Pending</span>
                      <span>{activity.pending_count} ({activity.pending_percentage}%)</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common tasks and shortcuts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Button 
              onClick={() => onNavigate('activities')} 
              variant="outline" 
              className="h-20 flex flex-col items-center justify-center gap-2"
            >
              <Activity className="h-6 w-6" />
              <span>Activities</span>
            </Button>
            
            {isAdmin && (
              <Button 
                onClick={() => onNavigate('users')} 
                variant="outline" 
                className="h-20 flex flex-col items-center justify-center gap-2"
              >
                <Users className="h-6 w-6" />
                <span>Users</span>
              </Button>
            )}
            
            <Button 
              onClick={() => onNavigate('profile')} 
              variant="outline" 
              className="h-20 flex flex-col items-center justify-center gap-2"
            >
              <Target className="h-6 w-6" />
              <span>Profile</span>
            </Button>
            
            <Button 
              onClick={() => onNavigate('activities')} 
              variant="outline" 
              className="h-20 flex flex-col items-center justify-center gap-2"
            >
              <FileText className="h-6 w-6" />
              <span>Reports</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Empty State */}
      {dashboardData && dashboardData.total_count === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Activities Found</h3>
            <p className="text-gray-500 mb-4">
              {selectedDays 
                ? `No activities found in the selected ${dateRangeOptions.find(opt => opt.value === selectedDays)?.label.toLowerCase()} period.`
                : 'No activities have been created yet.'
              }
            </p>
            <Button onClick={() => onNavigate('activities')} variant="outline">
              {isAdmin ? 'View All Activities' : 'Create Activity'}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default Dashboard

