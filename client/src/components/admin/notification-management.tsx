import { useState } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { User } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserSearchCombobox } from "@/components/ui/user-search-combobox";
import { Switch } from "@/components/ui/switch";
import { Send, Users, User as UserIcon } from "lucide-react";

export function NotificationManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isGlobal, setIsGlobal] = useState(true);
  const [formData, setFormData] = useState({
    title: "",
    message: "",
    type: "info" as "info" | "success" | "warning" | "error",
    userId: ""
  });

  const { data: users = [] } = useQuery<User[]>({
    queryKey: ["/api/admin/users"],
  });

  const sendNotificationMutation = useMutation({
    mutationFn: async (notificationData: any) => {
      const response = await apiRequest("POST", "/api/admin/notifications", notificationData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Notification sent successfully!",
      });
      // Reset form
      setFormData({
        title: "",
        message: "",
        type: "info",
        userId: ""
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send notification",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.message.trim()) {
      toast({
        title: "Error",
        description: "Title and message are required",
        variant: "destructive",
      });
      return;
    }

    if (!isGlobal && !formData.userId) {
      toast({
        title: "Error",
        description: "Please select a user for individual notifications",
        variant: "destructive",
      });
      return;
    }

    sendNotificationMutation.mutate({
      title: formData.title,
      message: formData.message,
      type: formData.type,
      isGlobal,
      userId: isGlobal ? undefined : formData.userId
    });
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "success":
        return "border-green-200 bg-green-50";
      case "warning":
        return "border-yellow-200 bg-yellow-50";
      case "error":
        return "border-red-200 bg-red-50";
      default:
        return "border-blue-200 bg-blue-50";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "success":
        return "✅";
      case "warning":
        return "⚠️";
      case "error":
        return "❌";
      default:
        return "ℹ️";
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Send Notification Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Send className="w-5 h-5" />
            <span>Send Notification</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Global vs Individual Toggle */}
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center space-x-3">
                {isGlobal ? (
                  <Users className="w-5 h-5 text-blue-600" />
                ) : (
                  <UserIcon className="w-5 h-5 text-green-600" />
                )}
                <div>
                  <p className="font-medium">
                    {isGlobal ? "Send to All Users" : "Send to Specific User"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {isGlobal 
                      ? "This notification will be visible to all users" 
                      : "This notification will only be visible to the selected user"
                    }
                  </p>
                </div>
              </div>
              <Switch
                checked={isGlobal}
                onCheckedChange={setIsGlobal}
              />
            </div>

            {/* User Selection (if not global) */}
            {!isGlobal && (
              <div>
                <Label htmlFor="userId">Select User</Label>
                <UserSearchCombobox
                  users={users}
                  value={formData.userId}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, userId: value }))}
                  placeholder="Search and select a user..."
                />
              </div>
            )}

            {/* Notification Type */}
            <div>
              <Label htmlFor="type">Notification Type</Label>
              <Select value={formData.type} onValueChange={(value: any) => setFormData(prev => ({ ...prev, type: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="info">ℹ️ Information</SelectItem>
                  <SelectItem value="success">✅ Success</SelectItem>
                  <SelectItem value="warning">⚠️ Warning</SelectItem>
                  <SelectItem value="error">❌ Error</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Title */}
            <div>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Notification title"
                maxLength={100}
              />
            </div>

            {/* Message */}
            <div>
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                value={formData.message}
                onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                placeholder="Notification message"
                rows={4}
                maxLength={500}
              />
              <p className="text-xs text-muted-foreground mt-1">
                {formData.message.length}/500 characters
              </p>
            </div>

            <Button 
              type="submit" 
              disabled={sendNotificationMutation.isPending}
              className="w-full"
            >
              {sendNotificationMutation.isPending ? "Sending..." : "Send Notification"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Preview */}
      <Card>
        <CardHeader>
          <CardTitle>Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              This is how the notification will appear to users:
            </p>
            
            <div className={`rounded-lg border p-3 ${getTypeColor(formData.type)}`}>
              <div className="flex items-start justify-between space-x-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-sm">
                      {getTypeIcon(formData.type)}
                    </span>
                    <p className="text-sm font-medium">
                      {formData.title || "Notification Title"}
                    </p>
                    <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">
                    {formData.message || "Your notification message will appear here..."}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    just now
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 bg-muted rounded-lg">
              <h4 className="text-sm font-medium mb-2">Delivery Details</h4>
              <div className="space-y-1 text-xs text-muted-foreground">
                <p>Type: {formData.type}</p>
                <p>Audience: {isGlobal ? "All Users" : formData.userId ? users.find(u => u.id === formData.userId)?.fullName || "Selected User" : "No user selected"}</p>
                <p>Recipients: {isGlobal ? `${users.length} users` : "1 user"}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}