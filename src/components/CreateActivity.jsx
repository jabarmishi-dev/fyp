import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Plus, Save, X, Calendar, FileText, AlertCircle } from 'lucide-react'

const CreateActivity = ({ onActivityCreated, trigger }) => {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [activityTypes, setActivityTypes] = useState([])
  const [statusChoices, setStatusChoices] = useState([])
  
  const [formData, setFormData] = useState({
    activity_type: '',
    description: '',
    deadline: '',
    status: 'PENDING'
  })

  useEffect(() => {
    if (open) {
      fetchActivityMeta()
    }
  }, [open])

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
          setStatusChoices(data.data.status_choices || [])
        }
      }
    } catch (error) {
      console.error('Failed to fetch activity metadata:', error)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    // Validate required fields
    if (!formData.activity_type || !formData.description) {
      setError('Activity type and description are required')
      setLoading(false)
      return
    }

    try {
      const token = localStorage.getItem('access_token')
      const response = await fetch('https://8000-itk9c2s4f744y77klzjas-9ea9520d.manusvm.computer/api/v1/activities/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          deadline: formData.deadline || null
        }),
      })

      const data = await response.json()

      if (response.ok && data.status) {
        setSuccess('Activity created successfully!')
        setFormData({
          activity_type: '',
          description: '',
          deadline: '',
          status: 'PENDING'
        })
        
        // Notify parent component
        if (onActivityCreated) {
          onActivityCreated(data.data)
        }
        
        // Close dialog after a short delay
        setTimeout(() => {
          setOpen(false)
          setSuccess('')
        }, 1500)
      } else {
        setError(data.message || 'Failed to create activity')
      }
    } catch (err) {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const resetForm = () => {
    setFormData({
      activity_type: '',
      description: '',
      deadline: '',
      status: 'PENDING'
    })
    setError('')
    setSuccess('')
  }

  const handleOpenChange = (newOpen) => {
    setOpen(newOpen)
    if (!newOpen) {
      resetForm()
    }
  }

  // Format date for input (YYYY-MM-DD)
  const formatDateForInput = (date) => {
    if (!date) return ''
    return new Date(date).toISOString().split('T')[0]
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Plus className="mr-2 h-4 w-4" />
            Create Activity
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <FileText className="mr-2 h-5 w-5" />
            Create New Activity
          </DialogTitle>
          <DialogDescription>
            Add a new activity to track progress and deadlines
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {success && (
            <Alert className="border-green-200 bg-green-50">
              <AlertDescription className="text-green-800">{success}</AlertDescription>
            </Alert>
          )}
          
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="activity_type">Activity Type *</Label>
            <Select 
              value={formData.activity_type} 
              onValueChange={(value) => handleInputChange('activity_type', value)}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Select activity type" />
              </SelectTrigger>
              <SelectContent>
                {activityTypes.map(type => (
                  <SelectItem key={type.type} value={type.type}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              placeholder="Enter activity description..."
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              required
              rows={3}
              className="resize-none"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="deadline" className="flex items-center">
              <Calendar className="mr-2 h-4 w-4" />
              Deadline (Optional)
            </Label>
            <Input
              id="deadline"
              type="date"
              value={formatDateForInput(formData.deadline)}
              onChange={(e) => handleInputChange('deadline', e.target.value)}
              min={new Date().toISOString().split('T')[0]} // Prevent past dates
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Initial Status</Label>
            <Select 
              value={formData.status} 
              onValueChange={(value) => handleInputChange('status', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {statusChoices.map(status => (
                  <SelectItem key={status.type} value={status.type}>
                    {status.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="bg-blue-50 p-3 rounded-lg">
            <h4 className="font-medium text-blue-900 text-sm mb-1">Tips for Creating Activities</h4>
            <ul className="text-xs text-blue-800 space-y-1">
              <li>• Choose a descriptive activity type that matches your task</li>
              <li>• Provide clear, detailed descriptions for better tracking</li>
              <li>• Set realistic deadlines to maintain productivity</li>
              <li>• Start with 'PENDING' status for new activities</li>
            </ul>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={loading}
            >
              <X className="mr-2 h-4 w-4" />
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700"
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Creating...</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Save className="h-4 w-4" />
                  <span>Create Activity</span>
                </div>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default CreateActivity

