import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Copy, Code, User, QrCode, BarChart3, Key, Bell, Shield, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { DocsNavigation } from "@/components/ui/docs-navigation";
import { useLanguage } from "@/contexts/language-provider";

const generateApiCategories = (token: string | null) => [
  {
    title: "👤 User Authentication & Management",
    icon: User,
    description: "User registration, login, profile management and authentication",
    endpoints: [
      {
        method: "POST",
        path: "/api/auth/register",
        description: "Create a new user account",
        curl: `curl -X POST "${window.location.origin}/api/auth/register" \\
  -H "Content-Type: application/json" \\
  -d '{
    "fullName": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'`,
      },
      {
        method: "POST",
        path: "/api/auth/login",
        description: "Authenticate user and get JWT token",
        curl: `curl -X POST "${window.location.origin}/api/auth/login" \\
  -H "Content-Type: application/json" \\
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'`,
      },
      {
        method: "GET",
        path: "/api/auth/me",
        description: "Get current authenticated user information",
        curl: `curl -X GET "${window.location.origin}/api/auth/me" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "PUT",
        path: "/api/auth/profile",
        description: "Update user profile information",
        curl: `curl -X PUT "${window.location.origin}/api/auth/profile" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}" \\
  -d '{
    "fullName": "John Updated",
    "email": "john.updated@example.com"
  }'`,
      },
      {
        method: "PUT",
        path: "/api/auth/change-password",
        description: "Change user password",
        curl: `curl -X PUT "${window.location.origin}/api/auth/change-password" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}" \\
  -d '{
    "currentPassword": "oldpassword",
    "newPassword": "newpassword123"
  }'`,
      },
      {
        method: "POST",
        path: "/api/auth/logout",
        description: "Logout user (deactivates admin session if admin)",
        curl: `curl -X POST "${window.location.origin}/api/auth/logout" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      }
    ]
  },
  {
    title: "🎯 QR Code Management",
    icon: QrCode,
    description: "Create, update, delete and manage QR codes with full customization",
    endpoints: [
      {
        method: "GET",
        path: "/api/qr-codes",
        description: "Get all QR codes for authenticated user",
        curl: `curl -X GET "${window.location.origin}/api/qr-codes" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "POST",
        path: "/api/qr-codes",
        description: "Create a new QR code with styling options",
        curl: `curl -X POST "${window.location.origin}/api/qr-codes" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}" \\
  -d '{
    "name": "My Styled QR Code",
    "destinationUrl": "https://example.com",
    "category": "marketing",
    "dotsColor": "#2563eb",
    "dotsType": "rounded",
    "backgroundColorSolid": "#ffffff",
    "cornerSquareColor": "#1e40af",
    "cornerSquareType": "extra-rounded",
    "logoSize": 40,
    "errorCorrectionLevel": "M"
  }'`,
      },
      {
        method: "PUT",
        path: "/api/qr-codes/:id",
        description: "Update all fields of an existing QR code",
        curl: `curl -X PUT "${window.location.origin}/api/qr-codes/QR_CODE_ID" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}" \\
  -d '{
    "name": "Updated QR Code",
    "destinationUrl": "https://new-url.com",
    "dotsColor": "#ef4444"
  }'`,
      },
      {
        method: "PATCH",
        path: "/api/qr-codes/:id",
        description: "Partially update specific fields of a QR code",
        curl: `curl -X PATCH "${window.location.origin}/api/qr-codes/QR_CODE_ID" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}" \\
  -d '{
    "name": "New Name Only"
  }'`,
      },
      {
        method: "DELETE",
        path: "/api/qr-codes/:id",
        description: "Delete a QR code (user must own it)",
        curl: `curl -X DELETE "${window.location.origin}/api/qr-codes/QR_CODE_ID" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "GET",
        path: "/qr/:shortCode",
        description: "Public endpoint for QR code scanning (redirects to destination)",
        curl: `curl -X GET "${window.location.origin}/qr/SHORT_CODE"`,
      }
    ]
  },
  {
    title: "📊 Analytics & Reporting",
    icon: BarChart3,
    description: "Comprehensive analytics and scan tracking for QR codes",
    endpoints: [
      {
        method: "GET",
        path: "/api/analytics/dashboard",
        description: "Get overview statistics for authenticated user",
        curl: `curl -X GET "${window.location.origin}/api/analytics/dashboard" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "GET",
        path: "/api/analytics/charts/:timeRange",
        description: "Get chart data for time periods (7d, 30d, 90d)",
        curl: `curl -X GET "${window.location.origin}/api/analytics/charts/30d" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "GET",
        path: "/api/analytics/qr-code/:id",
        description: "Get detailed analytics for specific QR code",
        curl: `curl -X GET "${window.location.origin}/api/analytics/qr-code/QR_CODE_ID" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "GET",
        path: "/api/analytics/scans/:timeRange",
        description: "Get paginated list of recent scans with filtering",
        curl: `curl -X GET "${window.location.origin}/api/analytics/scans/7d?page=1&limit=50" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      }
    ]
  },
  {
    title: "🔑 Activation Keys",
    icon: Key,
    description: "Use activation keys to expand QR code quotas",
    endpoints: [
      {
        method: "POST",
        path: "/api/activation-keys/use",
        description: "Use an activation key to increase QR code quota",
        curl: `curl -X POST "${window.location.origin}/api/activation-keys/use" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}" \\
  -d '{
    "keyCode": "ABCD-1234-EFGH-5678"
  }'`,
      }
    ]
  },
  {
    title: "📬 Notifications",
    icon: Bell,
    description: "Manage user notifications and system messages",
    endpoints: [
      {
        method: "GET",
        path: "/api/notifications",
        description: "Get all notifications for authenticated user",
        curl: `curl -X GET "${window.location.origin}/api/notifications" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "POST",
        path: "/api/notifications/:id/read",
        description: "Mark specific notification as read",
        curl: `curl -X POST "${window.location.origin}/api/notifications/NOTIFICATION_ID/read" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "POST",
        path: "/api/notifications/read-all",
        description: "Mark all notifications as read",
        curl: `curl -X POST "${window.location.origin}/api/notifications/read-all" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      }
    ]
  },
  {
    title: "🛡️ Admin Panel",
    icon: Shield,
    description: "Administrative functions (requires admin role)",
    note: "All admin endpoints require user to have 'admin' role",
    endpoints: [
      {
        method: "GET",
        path: "/api/admin/users",
        description: "Get list of all users in the system",
        curl: `curl -X GET "${window.location.origin}/api/admin/users" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "PUT",
        path: "/api/admin/users/:userId",
        description: "Update user information, role, or quota",
        curl: `curl -X PUT "${window.location.origin}/api/admin/users/USER_ID" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}" \\
  -d '{
    "fullName": "Updated Name",
    "role": "admin",
    "qrCodeQuota": 50
  }'`,
      },
      {
        method: "DELETE",
        path: "/api/admin/users/:userId",
        description: "Delete user account (cannot delete own account)",
        curl: `curl -X DELETE "${window.location.origin}/api/admin/users/USER_ID" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "POST",
        path: "/api/admin/users/:userId/reset-password",
        description: "Reset user password and send notification",
        curl: `curl -X POST "${window.location.origin}/api/admin/users/USER_ID/reset-password" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "GET",
        path: "/api/admin/activation-keys",
        description: "Get all activation keys",
        curl: `curl -X GET "${window.location.origin}/api/admin/activation-keys" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "POST",
        path: "/api/admin/activation-keys",
        description: "Create new activation key",
        curl: `curl -X POST "${window.location.origin}/api/admin/activation-keys" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}" \\
  -d '{
    "qrCodeQuantity": 25,
    "expiresAt": "2024-12-31T23:59:59Z"
  }'`,
      },
      {
        method: "POST",
        path: "/api/admin/notifications",
        description: "Create notification for users",
        curl: `curl -X POST "${window.location.origin}/api/admin/notifications" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}" \\
  -d '{
    "title": "System Maintenance",
    "message": "Scheduled maintenance tonight",
    "type": "warning",
    "isGlobal": true
  }'`,
      },
      {
        method: "DELETE",
        path: "/api/admin/notifications/:id",
        description: "Delete notification",
        curl: `curl -X DELETE "${window.location.origin}/api/admin/notifications/NOTIFICATION_ID" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "GET",
        path: "/api/admin/stats",
        description: "Get overall system statistics",
        curl: `curl -X GET "${window.location.origin}/api/admin/stats" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      }
    ]
  },
  {
    title: "🚀 Admin Monitoring & Security",
    icon: AlertTriangle,
    description: "Admin activity logging and session monitoring",
    note: "Security monitoring endpoints for administrators",
    endpoints: [
      {
        method: "GET",
        path: "/api/admin/activity-logs",
        description: "Get admin activity logs for security monitoring",
        curl: `curl -X GET "${window.location.origin}/api/admin/activity-logs?limit=100" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "GET",
        path: "/api/admin/sessions",
        description: "Get active admin sessions",
        curl: `curl -X GET "${window.location.origin}/api/admin/sessions" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "GET",
        path: "/api/admin/admin-stats",
        description: "Get admin session and activity statistics",
        curl: `curl -X GET "${window.location.origin}/api/admin/admin-stats" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      }
    ]
  }
];

const navigationItems = [
  { id: "auth-management", title: "👤 User Authentication & Management", icon: "👤" },
  { id: "qr-management", title: "🎯 QR Code Management", icon: "🎯" },
  { id: "analytics-reporting", title: "📊 Analytics & Reporting", icon: "📊" },
  { id: "activation-keys", title: "🔑 Activation Keys", icon: "🔑" },
  { id: "notifications", title: "📬 Notifications", icon: "📬" },
  { id: "admin-panel", title: "🛡️ Admin Panel", icon: "🛡️" },
  { id: "admin-monitoring", title: "🚀 Admin Monitoring & Security", icon: "🚀" },
  { id: "error-responses", title: "📝 Error Responses", icon: "📝" },
];

export default function APIDocs() {
  const { toast } = useToast();
  const { token } = useAuth();
  const { t } = useLanguage();
  
  // Get the actual JWT token from localStorage as backup
  const actualToken = token || localStorage.getItem('token') || 'YOUR_JWT_TOKEN';

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "cURL command copied to clipboard",
    });
  };

  const getMethodColor = (method: string) => {
    switch (method) {
      case "GET":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "POST":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "PUT":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      case "PATCH":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
      case "DELETE":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200";
    }
  };

  return (
    <div className="h-full flex flex-col">
      <Header 
        title={t("docs.title")} 
        description={t("docs.description")} 
      />
      
      <main className="flex-1 overflow-auto p-6">
        <div className="max-w-5xl">
          {/* Authentication Info */}
          <Card id="authentication" className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Code className="w-5 h-5" />
                <span>🔐 Authentication</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                All API requests (except public QR redirect and register/login) require authentication using a Bearer token.
                Include the token in the Authorization header:
              </p>
              <div className="bg-muted rounded-lg p-4 mb-4">
                <code className="text-sm">Authorization: Bearer {actualToken}</code>
              </div>
              <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  <strong>Note:</strong> Admin endpoints use the same JWT token from login. The system automatically checks if the user has admin privileges.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* API Categories */}
          <div className="space-y-8">
            {generateApiCategories(actualToken).map((category, categoryIndex) => (
              <Card key={categoryIndex} id={navigationItems[categoryIndex]?.id} className="overflow-hidden">
                <CardHeader className="bg-muted/30">
                  <CardTitle className="flex items-center space-x-3">
                    <category.icon className="w-6 h-6 text-primary" />
                    <span>{category.title}</span>
                  </CardTitle>
                  <p className="text-muted-foreground">{category.description}</p>
                  {category.note && (
                    <div className="bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-lg p-3 mt-2">
                      <p className="text-sm text-amber-800 dark:text-amber-200">
                        <strong>Note:</strong> {category.note}
                      </p>
                    </div>
                  )}
                </CardHeader>
                <CardContent className="p-0">
                  <div className="space-y-0">
                    {category.endpoints.map((endpoint, endpointIndex) => (
                      <div key={endpointIndex} className="border-b last:border-b-0 p-6">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <Badge className={getMethodColor(endpoint.method)}>
                              {endpoint.method}
                            </Badge>
                            <code className="text-sm font-mono bg-muted px-2 py-1 rounded">
                              {endpoint.path}
                            </code>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copyToClipboard(endpoint.curl)}
                            data-testid={`copy-curl-${categoryIndex}-${endpointIndex}`}
                          >
                            <Copy className="w-4 h-4" />
                          </Button>
                        </div>
                        <p className="text-muted-foreground mb-4">{endpoint.description}</p>
                        <div className="bg-gray-900 dark:bg-gray-950 text-gray-100 rounded-lg p-4 overflow-x-auto">
                          <pre className="text-sm whitespace-pre-wrap">
                            <code>{endpoint.curl}</code>
                          </pre>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* QR Code Styling Guide */}
          <Card id="qr-styling" className="mt-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <QrCode className="w-5 h-5" />
                <span>🎨 QR Code Styling Options</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-2">Dot Types</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li><code>square</code> - Standard square dots</li>
                    <li><code>rounded</code> - Rounded corner dots</li>
                    <li><code>classy</code> - Elegant rectangular style</li>
                    <li><code>classy-rounded</code> - Elegant with rounded corners</li>
                    <li><code>extra-rounded</code> - Maximum rounding</li>
                    <li><code>dots</code> - Circular dots</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Corner Square Types</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li><code>square</code> - Standard square corners</li>
                    <li><code>extra-rounded</code> - Heavily rounded corners</li>
                    <li><code>dot</code> - Circular corner squares</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Error Correction Levels</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li><code>L</code> - Low (~7% recovery)</li>
                    <li><code>M</code> - Medium (~15% recovery) - Default</li>
                    <li><code>Q</code> - Quartile (~25% recovery)</li>
                    <li><code>H</code> - High (~30% recovery)</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Gradient Types</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li><code>linear</code> - Linear gradient</li>
                    <li><code>radial</code> - Radial gradient</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Response Format */}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>📝 Response Format & Error Codes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                All API responses follow a consistent JSON format:
              </p>
              <div className="bg-gray-900 dark:bg-gray-950 text-gray-100 rounded-lg p-4 mb-6">
                <pre className="text-sm">
                  <code>{`// Success Response
{
  "user": { ... },
  "message": "Success"
}

// Error Response
{
  "message": "Human-readable error description",
  "error": "Additional technical details"
}`}</code>
                </pre>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">HTTP Status Codes</h4>
                  <ul className="text-sm space-y-1">
                    <li><Badge variant="outline" className="text-green-600">200</Badge> Success</li>
                    <li><Badge variant="outline" className="text-yellow-600">400</Badge> Bad Request / Validation Error</li>
                    <li><Badge variant="outline" className="text-red-600">401</Badge> Unauthorized (missing/invalid token)</li>
                    <li><Badge variant="outline" className="text-red-600">403</Badge> Forbidden (insufficient permissions)</li>
                    <li><Badge variant="outline" className="text-red-600">404</Badge> Not Found</li>
                    <li><Badge variant="outline" className="text-red-600">500</Badge> Internal Server Error</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Security Features</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• JWT token-based authentication</li>
                    <li>• Role-based access control</li>
                    <li>• Admin activity logging</li>
                    <li>• Session management</li>
                    <li>• Input validation & sanitization</li>
                    <li>• Ownership verification</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      
      {/* Right Navigation */}
      <DocsNavigation items={navigationItems} />
    </div>
  );
}
