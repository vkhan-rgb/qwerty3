import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/layout/header";
import { useLanguage } from "@/contexts/language-provider";
import { ScanAnalyticsChart } from "@/components/charts/scan-analytics-chart";
import { QRCodeTable } from "@/components/qr/qr-code-table";
import { ActivationKeyForm } from "@/components/user/activation-key-form";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { QrCode } from "@shared/schema";
import { 
  QrCode as QrCodeIcon, 
  TrendingUp, 
  Calendar, 
  Battery,
  ArrowUp,
  ArrowDown,
  Activity
} from "lucide-react";

export default function Dashboard() {
  const { t } = useLanguage();
  const { data: dashboardStats, isLoading: statsLoading } = useQuery<{
    totalQrCodes: number;
    totalScans: number;
    monthlyScans: number;
    remainingQuota: number;
  }>({
    queryKey: ["/api/analytics/dashboard"],
  });

  const { data: qrCodes = [], isLoading: qrCodesLoading } = useQuery<QrCode[]>({
    queryKey: ["/api/qr-codes"],
  });

  const stats = dashboardStats || {
    totalQrCodes: 0,
    totalScans: 0,
    monthlyScans: 0,
    remainingQuota: 0,
  };

  const recentQrCodes = Array.isArray(qrCodes) ? qrCodes.slice(0, 5) : [];

  const StatCard = ({ 
    title, 
    value, 
    change, 
    icon: Icon, 
    iconColor,
    isLoading 
  }: {
    title: string;
    value: string | number;
    change?: string;
    icon: any;
    iconColor: string;
    isLoading?: boolean;
  }) => (
    <Card className="card-hover">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-muted-foreground text-sm">{title}</p>
            <div className="text-3xl font-bold text-foreground" data-testid={`stat-${title.toLowerCase().replace(/ /g, '-')}`}>
              {isLoading ? (
                <div className="h-8 w-20 bg-muted rounded loading-skeleton" />
              ) : (
                typeof value === 'number' ? value.toLocaleString() : value
              )}
            </div>
            {change && !isLoading && (
              <p className={`text-sm mt-1 flex items-center ${
                change.includes('+') ? 'text-emerald-600' : 'text-orange-600'
              }`}>
                {change.includes('+') ? (
                  <ArrowUp className="w-3 h-3 mr-1" />
                ) : (
                  <ArrowDown className="w-3 h-3 mr-1" />
                )}
                {change}
              </p>
            )}
          </div>
          <div className={`w-12 h-12 ${iconColor} rounded-lg flex items-center justify-center`}>
            <Icon className="text-xl" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const mockActivities = [
    {
      icon: QrCodeIcon,
      iconColor: "bg-blue-100 text-blue-600",
      title: "New QR code created",
      description: "Product Landing",
      time: "2 hours ago",
    },
    {
      icon: TrendingUp,
      iconColor: "bg-green-100 text-green-600",
      title: "High scan activity",
      description: "Contact Card reached 800+ scans",
      time: "3 hours ago",
    },
    {
      icon: Activity,
      iconColor: "bg-purple-100 text-purple-600",
      title: "QR code updated",
      description: "Event Registration destination changed",
      time: "1 day ago",
    },
  ];

  return (
    <div className="h-full flex flex-col">
      <Header 
        title={t("dashboard.title")} 
        description={t("dashboard.description")} 
      />
      
      <main className="flex-1 overflow-auto p-6">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total QR Codes"
            value={stats.totalQrCodes}
            change="+12% this month"
            icon={QrCodeIcon}
            iconColor="bg-blue-100 text-blue-600"
            isLoading={statsLoading}
          />
          <StatCard
            title="Total Scans"
            value={stats.totalScans}
            change="+23% this month"
            icon={TrendingUp}
            iconColor="bg-green-100 text-green-600"
            isLoading={statsLoading}
          />
          <StatCard
            title="This Month"
            value={stats.monthlyScans}
            change="+18% vs last month"
            icon={Calendar}
            iconColor="bg-purple-100 text-purple-600"
            isLoading={statsLoading}
          />
          <StatCard
            title="Remaining Quota"
            value={stats.remainingQuota}
            change={stats.remainingQuota <= 3 ? "Running low" : undefined}
            icon={Battery}
            iconColor={stats.remainingQuota <= 3 ? "bg-orange-100 text-orange-600" : "bg-gray-100 text-gray-600"}
            isLoading={statsLoading}
          />
        </div>

        {/* Charts Section */}
        <div className="mb-8">
          <ScanAnalyticsChart />
        </div>

        {/* Recent QR Codes & Activity */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Recent QR Codes */}
          <div className="xl:col-span-2">
            <Card>
              <div className="p-6 border-b border-border">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-foreground">Recent QR Codes</h3>
                  <Badge variant="outline" data-testid="view-all-link">
                    View All
                  </Badge>
                </div>
              </div>
              <div className="p-6">
                <QRCodeTable qrCodes={recentQrCodes} isLoading={qrCodesLoading} />
              </div>
            </Card>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Activation Key Form */}
            <ActivationKeyForm />

            {/* Recent Activity */}
            <Card>
              <div className="p-6 border-b border-border">
                <h3 className="text-lg font-semibold text-foreground">Recent Activity</h3>
              </div>
              <div className="p-6 space-y-4">
                {mockActivities.map((activity, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className={`w-8 h-8 ${activity.iconColor} rounded-full flex items-center justify-center flex-shrink-0`}>
                      <activity.icon className="text-sm" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground">{activity.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {activity.description} • {activity.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
