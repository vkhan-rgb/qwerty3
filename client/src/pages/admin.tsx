import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Header } from "@/components/layout/header";
import { ActivationKeys } from "@/components/admin/activation-keys";
import { useLanguage } from "@/contexts/language-provider";
import { UserManagement } from "@/components/admin/user-management";
import { NotificationManagement } from "@/components/admin/notification-management";
import { AdminActivityMonitoring } from "@/components/admin/admin-activity-monitoring";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { User } from "@shared/schema";
import { 
  Users, 
  Key, 
  QrCode,
  TrendingUp 
} from "lucide-react";

export default function Admin() {
  const { user } = useAuth();
  const { t } = useLanguage();
  
  const { data: adminStats, isLoading: statsLoading } = useQuery<{
    totalUsers: number;
    totalQrCodes: number;
    totalScans: number;
    activeKeys: number;
  }>({
    queryKey: ["/api/admin/stats"],
    enabled: user?.role === "admin",
  });

  const { data: users = [], isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ["/api/admin/users"],
    enabled: user?.role === "admin",
  });

  if (user?.role !== "admin") {
    return (
      <div className="h-full flex items-center justify-center">
        <Card>
          <CardContent className="p-8 text-center">
            <h2 className="text-xl font-semibold text-foreground mb-2">Access Denied</h2>
            <p className="text-muted-foreground">You need admin privileges to access this page.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const stats = adminStats || {
    totalUsers: 0,
    totalQrCodes: 0,
    totalScans: 0,
    activeKeys: 0,
  };

  const StatCard = ({ 
    title, 
    value, 
    icon: Icon, 
    iconColor 
  }: {
    title: string;
    value: number;
    icon: any;
    iconColor: string;
  }) => (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-muted-foreground text-sm">{title}</p>
            <p className="text-3xl font-bold text-foreground" data-testid={`admin-stat-${title.toLowerCase().replace(/ /g, '-')}`}>
              {statsLoading ? (
                <div className="h-8 w-20 bg-muted rounded loading-skeleton" />
              ) : (
                value.toLocaleString()
              )}
            </p>
          </div>
          <div className={`w-12 h-12 ${iconColor} rounded-lg flex items-center justify-center`}>
            <Icon className="text-xl" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="h-full flex flex-col">
      <Header 
        title={t("admin.title")} 
        description={t("admin.description")} 
      />
      
      <main className="flex-1 overflow-auto p-6">
        {/* Admin Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Users"
            value={stats.totalUsers}
            icon={Users}
            iconColor="bg-blue-100 text-blue-600"
          />
          <StatCard
            title="Active Keys"
            value={stats.activeKeys}
            icon={Key}
            iconColor="bg-green-100 text-green-600"
          />
          <StatCard
            title="Total QR Codes"
            value={stats.totalQrCodes}
            icon={QrCode}
            iconColor="bg-purple-100 text-purple-600"
          />
          <StatCard
            title="Total Scans"
            value={stats.totalScans}
            icon={TrendingUp}
            iconColor="bg-orange-100 text-orange-600"
          />
        </div>

        {/* Activation Key Management */}
        <div className="mb-8">
          <ActivationKeys />
        </div>

        {/* Notification Management */}
        <div className="mb-8">
          <Card>
            <div className="p-6 border-b border-border">
              <h3 className="text-lg font-semibold text-foreground">Notification Management</h3>
              <p className="text-muted-foreground text-sm">Send notifications to all users or specific individuals</p>
            </div>
            <CardContent className="p-6">
              <NotificationManagement />
            </CardContent>
          </Card>
        </div>

        {/* Admin Activity Monitoring */}
        <div className="mb-8">
          <Card>
            <div className="p-6 border-b border-border">
              <h3 className="text-lg font-semibold text-foreground">Admin Activity Monitoring</h3>
              <p className="text-muted-foreground text-sm">Monitor admin sessions and track all administrative activities</p>
            </div>
            <CardContent className="p-6">
              <AdminActivityMonitoring />
            </CardContent>
          </Card>
        </div>

        {/* Users Management */}
        <Card>
          <div className="p-6 border-b border-border">
            <h3 className="text-lg font-semibold text-foreground">Users Management</h3>
          </div>
          <CardContent className="p-6">
            <UserManagement users={users} isLoading={usersLoading} />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
