import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart
} from "recharts";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Smartphone, TabletSmartphone } from "lucide-react";

// Fallback data when no real data is available
const fallbackScanData = [
  { date: "Jan 1", scans: 45 },
  { date: "Jan 2", scans: 52 },
  { date: "Jan 3", scans: 61 },
  { date: "Jan 4", scans: 38 },
  { date: "Jan 5", scans: 47 },
  { date: "Jan 6", scans: 73 },
  { date: "Jan 7", scans: 89 },
  { date: "Jan 8", scans: 94 },
  { date: "Jan 9", scans: 67 },
  { date: "Jan 10", scans: 82 },
];


const fallbackAndroidData = [
  { device: "Samsung", scans: 2845, fill: "hsl(142, 76%, 36%)" },
  { device: "Google Pixel", scans: 1234, fill: "hsl(120, 60%, 45%)" },
  { device: "Huawei", scans: 891, fill: "hsl(100, 55%, 50%)" },
  { device: "Xiaomi", scans: 567, fill: "hsl(80, 50%, 55%)" },
];

const fallbackiOSData = [
  { device: "iPhone", scans: 2890, fill: "hsl(221, 83%, 53%)" },
  { device: "iPad", scans: 1245, fill: "hsl(200, 75%, 58%)" },
  { device: "iPod", scans: 156, fill: "hsl(180, 70%, 63%)" },
];

const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

export function ScanAnalyticsChart() {
  const [timeRange, setTimeRange] = useState("7d");
  
  const { data: analyticsData, isLoading } = useQuery<{
    scanTrends: Array<{ date: string; scans: number }>;
    androidDevices: Array<{ device: string; scans: number; fill: string }>;
    iosDevices: Array<{ device: string; scans: number; fill: string }>;
  }>({ 
    queryKey: [`/api/analytics/charts/${timeRange}`],
    retry: false,
  });
  
  const scanData = analyticsData?.scanTrends || fallbackScanData;
  // Show real data only - no fallback for Android/iOS to see actual device data
  const androidData = analyticsData?.androidDevices || [];
  const iosData = analyticsData?.iosDevices || [];

  return (
    <div className="space-y-6">
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Scan Trends */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle data-testid="chart-title-scans">Scan Analytics</CardTitle>
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-32" data-testid="select-time-range">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 3 months</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            {isLoading ? (
              <div className="h-64 flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={scanData}>
                  <defs>
                    <linearGradient id="scanGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" opacity={0.3} />
                  <XAxis 
                    dataKey="date" 
                    className="text-muted-foreground"
                    tick={{ fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis 
                    className="text-muted-foreground"
                    tick={{ fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "var(--radius)",
                      boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)"
                    }}
                    cursor={{ stroke: "hsl(var(--primary))", strokeWidth: 1, strokeDasharray: "5 5" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="scans"
                    stroke="hsl(var(--primary))"
                    strokeWidth={3}
                    fill="url(#scanGradient)"
                    dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }}
                    activeDot={{ 
                      r: 6, 
                      stroke: "hsl(var(--primary))", 
                      strokeWidth: 2,
                      fill: "hsl(var(--background))"
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </CardContent>
      </Card>


      {/* Android Devices */}
      <Card>
        <CardHeader>
          <CardTitle data-testid="chart-title-android" className="flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-green-600" />
            Android
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <defs>
                  {androidData.map((entry, index) => (
                    <linearGradient key={`gradient-android-${index}`} id={`androidGradient-${index}`} x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor={entry.fill} stopOpacity={1}/>
                      <stop offset="100%" stopColor={entry.fill} stopOpacity={0.7}/>
                    </linearGradient>
                  ))}
                </defs>
                <Pie
                  data={androidData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="scans"
                  animationBegin={0}
                  animationDuration={1000}
                >
                  {androidData.map((entry, index) => (
                    <Cell 
                      key={`cell-android-${index}`} 
                      fill={`url(#androidGradient-${index})`}
                      stroke={"hsl(var(--background))"}
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "var(--radius)",
                    boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)"
                  }}
                  formatter={(value: number, name: string) => [
                    `${value.toLocaleString()} scans`,
                    name
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-2">
            {androidData.map((item, index) => (
              <div key={item.device} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: item.fill }}
                  />
                  <span className="text-sm text-foreground">{item.device}</span>
                </div>
                <span className="text-sm text-muted-foreground">
                  {item.scans.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      
      {/* iOS Devices */}
      <Card>
        <CardHeader>
          <CardTitle data-testid="chart-title-ios" className="flex items-center gap-2">
            <TabletSmartphone className="w-5 h-5 text-blue-600" />
            iOS
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <defs>
                  {iosData.map((entry, index) => (
                    <linearGradient key={`gradient-ios-${index}`} id={`iosGradient-${index}`} x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor={entry.fill} stopOpacity={1}/>
                      <stop offset="100%" stopColor={entry.fill} stopOpacity={0.7}/>
                    </linearGradient>
                  ))}
                </defs>
                <Pie
                  data={iosData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="scans"
                  animationBegin={0}
                  animationDuration={1000}
                >
                  {iosData.map((entry, index) => (
                    <Cell 
                      key={`cell-ios-${index}`} 
                      fill={`url(#iosGradient-${index})`}
                      stroke={"hsl(var(--background))"}
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "var(--radius)",
                    boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)"
                  }}
                  formatter={(value: number, name: string) => [
                    `${value.toLocaleString()} scans`,
                    name
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-2">
            {iosData.map((item, index) => (
              <div key={item.device} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: item.fill }}
                  />
                  <span className="text-sm text-foreground">{item.device}</span>
                </div>
                <span className="text-sm text-muted-foreground">
                  {item.scans.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      </div>
    </div>
  );
}
