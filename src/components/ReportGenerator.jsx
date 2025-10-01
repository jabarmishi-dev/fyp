import { useState } from 'react'
import { Button } from '@/components/ui/button'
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
import { Input } from '@/components/ui/input'
import { FileText, Download, Calendar, AlertCircle, CheckCircle } from 'lucide-react'

const ReportGenerator = ({ trigger, currentFilters }) => {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  
  const [formData, setFormData] = useState({
    report_type: 'WEEKLY',
    days: '',
    report_format: 'pdf'
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const token = localStorage.getItem('access_token')
      
      // Build query parameters
      const params = new URLSearchParams({
        report_format: formData.report_format
      })

      if (formData.report_type !== 'CUSTOM') {
        params.append('report_type', formData.report_type)
      } else if (formData.days) {
        params.append('days', formData.days)
      }

      const response = await fetch(`https://8000-itk9c2s4f744y77klzjas-9ea9520d.manusvm.computer/api/v1/reports/generate/?${params}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (response.ok) {
        // Handle file download
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.style.display = 'none'
        a.href = url
        
        // Get filename from response headers or create default
        const contentDisposition = response.headers.get('content-disposition')
        let filename = `activity_report_${new Date().toISOString().split('T')[0]}.${formData.report_format}`
        
        if (contentDisposition) {
          const filenameMatch = contentDisposition.match(/filename="?([^"]+)"?/)
          if (filenameMatch) {
            filename = filenameMatch[1]
          }
        }
        
        a.download = filename
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
        
        setSuccess('Report generated and downloaded successfully!')
        
        // Close dialog after a short delay
        setTimeout(() => {
          setOpen(false)
          setSuccess('')
        }, 2000)
      } else {
        const errorData = await response.json()
        setError(errorData.message || 'Failed to generate report')
      }
    } catch (err) {
      console.error('Report generation error:', err)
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
      report_type: 'WEEKLY',
      days: '',
      report_format: 'pdf'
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

  const getReportDescription = () => {
    switch (formData.report_type) {
      case 'WEEKLY':
        return 'Generate a report for the last 7 days'
      case 'MONTHLY':
        return 'Generate a report for the last 30 days'
      case '5MONTH':
        return 'Generate a report for the last 5 months'
      case 'CUSTOM':
        return `Generate a report for the last ${formData.days || 'X'} days`
      default:
        return 'Select a report type to see description'
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline">
            <FileText className="mr-2 h-4 w-4" />
            Generate Reports
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <FileText className="mr-2 h-5 w-5" />
            Generate Activity Report
          </DialogTitle>
          <DialogDescription>
            Create and download comprehensive activity reports
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {success && (
            <Alert className="border-green-200 bg-green-50">
              <CheckCircle className="h-4 w-4" />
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
            <Label htmlFor="report_type">Report Period</Label>
            <Select 
              value={formData.report_type} 
              onValueChange={(value) => handleInputChange('report_type', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select report period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="WEEKLY">Last 7 Days</SelectItem>
                <SelectItem value="MONTHLY">Last 30 Days</SelectItem>
                <SelectItem value="5MONTH">Last 5 Months</SelectItem>
                <SelectItem value="CUSTOM">Custom Days</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-sm text-gray-600">{getReportDescription()}</p>
          </div>

          {formData.report_type === 'CUSTOM' && (
            <div className="space-y-2">
              <Label htmlFor="days" className="flex items-center">
                <Calendar className="mr-2 h-4 w-4" />
                Number of Days
              </Label>
              <Input
                id="days"
                type="number"
                placeholder="Enter number of days (e.g., 14)"
                value={formData.days}
                onChange={(e) => handleInputChange('days', e.target.value)}
                min="1"
                max="365"
                required={formData.report_type === 'CUSTOM'}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="report_format">Report Format</Label>
            <Select 
              value={formData.report_format} 
              onValueChange={(value) => handleInputChange('report_format', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pdf">PDF Document</SelectItem>
                <SelectItem value="xlsx">Excel Spreadsheet</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {currentFilters && Object.keys(currentFilters).length > 0 && (
            <Card className="bg-blue-50 border-blue-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-blue-900">Current Filters Applied</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="text-xs text-blue-800 space-y-1">
                  {currentFilters.status && currentFilters.status !== 'all' && (
                    <p>• Status: {currentFilters.status}</p>
                  )}
                  {currentFilters.type && currentFilters.type !== 'all' && (
                    <p>• Type: {currentFilters.type}</p>
                  )}
                  {currentFilters.search && (
                    <p>• Search: "{currentFilters.search}"</p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="bg-gray-50 p-3 rounded-lg">
            <h4 className="font-medium text-gray-900 text-sm mb-1">Report Contents</h4>
            <ul className="text-xs text-gray-700 space-y-1">
              <li>• Activity summary and statistics</li>
              <li>• Completion rates and progress tracking</li>
              <li>• Deadline analysis and overdue items</li>
              <li>• Activity type breakdown</li>
              <li>• Time-based activity trends</li>
            </ul>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={loading}
            >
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
                  <span>Generating...</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Download className="h-4 w-4" />
                  <span>Generate & Download</span>
                </div>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default ReportGenerator

