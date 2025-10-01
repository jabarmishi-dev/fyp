import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Alert, AlertDescription } from '@/components/ui/alert'
import CreateActivity from './CreateActivity'
import ReportGenerator from './ReportGenerator'
import { 
  Activity, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  Plus,
  FileText,
  Search,
  Filter,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  RefreshCw
} from 'lucide-react'

const Activities = ({ user, onBack, initialFilter }) => {
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState(initialFilter || 'all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [sortBy, setSortBy] = useState('-created_at')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [itemsPerPage] = useState(10)
  const [activityTypes, setActivityTypes] = useState([])

  useEffect(() => {
    fetchActivityMeta()
    fetchActivities()
  }, [])

  useEffect(() => {
    fetchActivities()
  }, [searchTerm, statusFilter, typeFilter, sortBy, currentPage])

  const fetchActivityMeta = async () => {
    try {
      const token = localStorage.getItem('access_token')
      const response = await fetch('https://8000-itk9c2s4f744y77klzjas-9ea9520d.manusvm.computer/api/v1/activities/meta/', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        if (data.status && data.data) {
          setActivityTypes(data.data.activity_types || [])
        }
      }
    } catch (error) {
      console.error('Failed to fetch activity metadata:', error)
    }
  }

  const fetchActivities = async () => {
    try {
      setLoading(true)
      setError('')
      const token = localStorage.getItem('access_token')
      
      // Build query parameters
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: itemsPerPage.toString(),
        order_by: sortBy
      })

      // Add filters if they exist
      if (searchTerm.trim()) {
        params.append('activity_type', searchTerm.trim())
      }
      
      if (statusFilter !== 'all') {
        if (statusFilter === 'pending') {
          params.append('status', 'PENDING')
        } else {
          params.append('status', statusFilter.toUpperCase())
        }
      }

      if (typeFilter !== 'all') {
        params.append('activity_type', typeFilter)
      }

      const response = await fetch(`https://8000-itk9c2s4f744y77klzjas-9ea9520d.manusvm.computer/api/v1/activities/?${params}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        if (data.status && data.data) {
          setActivities(data.data.data || [])
          setTotalCount(data.data.total_count || 0)
          setTotalPages(data.data.pagination?.total_pages || 1)
        } else {
          setError(data.message || 'Failed to fetch activities')
        }
      } else {
        const errorData = await response.json()
        setError(errorData.message || 'Failed to fetch activities')
      }
    } catch (error) {
      console.error('Failed to fetch activities:', error)
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleSort = (field) => {
    let newSortBy
    if (sortBy === field) {
      newSortBy = sortBy.startsWith('-') ? field : `-${field}`
    } else if (sortBy === `-${field}`) {
      newSortBy = field
    } else {
      newSortBy = field
    }
    setSortBy(newSortBy)
    setCurrentPage(1)
  }

  const getSortIcon = (field) => {
    if (sortBy === field) return <ArrowUp className="h-4 w-4" />
    if (sortBy === `-${field}`) return <ArrowDown className="h-4 w-4" />
    return <ArrowUpDown className="h-4 w-4" />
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

  const handleActivityCreated = (newActivity) => {
    // Refresh the activities list
    fetchActivities()
  }

  const clearFilters = () => {
    setSearchTerm('')
    setStatusFilter('all')
    setTypeFilter('all')
    setSortBy('-created_at')
    setCurrentPage(1)
  }

  // Get current filters for report generation
  const getCurrentFilters = () => {
    return {
      status: statusFilter,
      type: typeFilter,
      search: searchTerm
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 text-center">Activities</h2>
          <p className="text-gray-600">Manage and track course activities</p>
        </div>
        <div className="flex space-x-2">
          <ReportGenerator 
            currentFilters={getCurrentFilters()}
            trigger={
              <Button variant="outline">
                <FileText className="mr-2 h-4 w-4" />
                Generate Reports
              </Button>
            }
          />
          <CreateActivity 
            onActivityCreated={handleActivityCreated}
            trigger={
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="mr-2 h-4 w-4" />
                Create Activity
              </Button>
            }
          />
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center">
              <Filter className="mr-2 h-5 w-5" />
              Filters & Search
            </div>
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Clear Filters
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="search">Search Activities</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="search"
                  placeholder="Search by activity type..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Status Filter</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending Activities</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Activity Type</Label>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {activityTypes.map(type => (
                    <SelectItem key={type.type} value={type.type}>{type.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Sort By</Label>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="deadline">Deadline (Closest First)</SelectItem>
                  <SelectItem value="-deadline">Deadline (Furthest First)</SelectItem>
                  <SelectItem value="activity_type">Name (A-Z)</SelectItem>
                  <SelectItem value="-activity_type">Name (Z-A)</SelectItem>
                  <SelectItem value="status">Status (A-Z)</SelectItem>
                  <SelectItem value="-created_at">Recently Created</SelectItem>
                  <SelectItem value="created_at">Oldest First</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Activities Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Activities ({totalCount})</span>
            <Button variant="ghost" size="sm" onClick={fetchActivities} disabled={loading}>
              <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </CardTitle>
          <CardDescription>
            Showing page {currentPage} of {totalPages} ({totalCount} total activities)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead 
                      className="cursor-pointer hover:bg-gray-50"
                      onClick={() => handleSort('activity_type')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>Activity</span>
                        {getSortIcon('activity_type')}
                      </div>
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-gray-50"
                      onClick={() => handleSort('status')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>Status</span>
                        {getSortIcon('status')}
                      </div>
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-gray-50"
                      onClick={() => handleSort('deadline')}
                    >
                      <div className="flex items-center space-x-1">
                        <span>Deadline</span>
                        {getSortIcon('deadline')}
                      </div>
                    </TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activities.map((activity) => (
                    <TableRow key={activity.activity_id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(activity.status)}
                          <span>{activity.activity_type}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(activity.status)}>
                          {activity.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatDate(activity.deadline)}</TableCell>
                      <TableCell className="max-w-xs truncate">
                        {activity.description || 'No description'}
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm">
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {activities.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No activities found matching your criteria
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <div className="text-sm text-gray-600">
                    Page {currentPage} of {totalPages}
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default Activities

