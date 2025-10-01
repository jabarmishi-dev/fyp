import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, BookOpen, Activity, Users, Bell, FileText, Filter, Search } from 'lucide-react'

const UserGuide = ({ onBack, user }) => {
  const isAdmin = user?.role_id?.role_name === 'ADMIN'

  const sections = [
    {
      title: "Getting Started",
      icon: <BookOpen className="h-5 w-5" />,
      items: [
        "Login with your email and password",
        "Navigate using the sidebar menu",
        "Check notifications in the header bell icon",
        "Access your profile from the dropdown menu"
      ]
    },
    {
      title: "Dashboard Overview",
      icon: <Activity className="h-5 w-5" />,
      items: [
        "View activity statistics and progress",
        "See recent activities and deadlines",
        "Monitor completion rates",
        "Quick access to pending tasks"
      ]
    },
    {
      title: "Managing Activities",
      icon: <FileText className="h-5 w-5" />,
      items: [
        "Create new activities using the 'Create Activity' button",
        "Filter activities by status (All, Pending, Completed)",
        "Sort activities by deadline or name",
        "Generate reports for activity analysis",
        "View detailed activity information"
      ]
    },
    ...(isAdmin ? [{
      title: "User Management (Admin)",
      icon: <Users className="h-5 w-5" />,
      items: [
        "View all system users",
        "Search users by name or email",
        "Sort users by creation date or name",
        "Monitor user activity and roles",
        "Manage user permissions"
      ]
    }] : []),
    {
      title: "Notifications",
      icon: <Bell className="h-5 w-5" />,
      items: [
        "Click on notifications to mark as read",
        "Activity-related notifications redirect to Activities page",
        "Pending activity notifications filter to pending items",
        "Check notification count in the header"
      ]
    },
    {
      title: "Filtering and Searching",
      icon: <Filter className="h-5 w-5" />,
      items: [
        "Use filter dropdowns to narrow down results",
        "Search by name, email, or activity title",
        "Combine filters for precise results",
        "Clear filters to see all items"
      ]
    },
    {
      title: "Reports",
      icon: <Search className="h-5 w-5" />,
      items: [
        "Generate activity reports from the Activities page",
        "Export data for external analysis",
        "View completion statistics",
        "Track progress over time"
      ]
    }
  ]

  const shortcuts = [
    { key: "Ctrl + /", action: "Open search" },
    { key: "Ctrl + N", action: "Create new activity" },
    { key: "Ctrl + H", action: "Go to dashboard" },
    { key: "Esc", action: "Close modals/dropdowns" }
  ]

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <Button
          variant="ghost"
          onClick={onBack}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
        <h1 className="text-3xl font-bold text-gray-900 text-center">User Guide</h1>
        <p className="text-gray-600 text-center mt-2">Learn how to use the Course Activity Management System</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {sections.map((section, index) => (
          <Card key={index} className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                {section.icon}
                <span>{section.title}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {section.items.map((item, itemIndex) => (
                  <li key={itemIndex} className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-sm text-gray-700">{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mt-6 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BookOpen className="h-5 w-5" />
            <span>Keyboard Shortcuts</span>
          </CardTitle>
          <CardDescription>
            Speed up your workflow with these keyboard shortcuts
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2">
            {shortcuts.map((shortcut, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm text-gray-700">{shortcut.action}</span>
                <Badge variant="secondary" className="font-mono text-xs">
                  {shortcut.key}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="mt-6 shadow-lg border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="text-blue-900">Need More Help?</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm text-blue-800">
            <p>
              <strong>Demo Credentials:</strong> Use admin@example.com / admin123 to explore all features
            </p>
            <p>
              <strong>Role-based Access:</strong> Features may vary based on your user role (Admin, Instructor, Student)
            </p>
            <p>
              <strong>Data Persistence:</strong> All changes are saved automatically and persist across sessions
            </p>
            <p>
              <strong>Browser Compatibility:</strong> Best experienced on modern browsers (Chrome, Firefox, Safari, Edge)
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default UserGuide

