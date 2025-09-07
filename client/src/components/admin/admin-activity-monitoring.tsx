import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow, format } from "date-fns";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Activity, 
  Clock, 
  Monitor, 
  Search,
  Shield,
  Users,
  Globe,
  Smartphone,
  Filter
} from "lucide-react";

interface AdminActivityLog {
  id: string;
  adminId: string;
  adminName: string;
  adminEmail: string;
  sessionId: string;
  action: string;
  resource: string;
  resourceId?: string;
  details: any;
  ipAddress: string;
  userAgent: string;
  createdAt: string;
}

interface AdminSession {
  id: string;
  adminId: string;
  sessionToken: string;
  ipAddress: string;
  userAgent: string;
  country?: string;
  city?: string;
  device: string;
  browser: string;
  os: string;
  isActive: boolean;
  lastActivity: string;
  createdAt: string;
}

interface AdminStats {
  totalSessions: number;
  activeSessions: number;
  recentActivities: number;
  uniqueAdmins: number;
}

export function AdminActivityMonitoring() {
  const [searchQuery, setSearchQuery] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [limit, setLimit] = useState(50);

  const { data: activityLogs = [], isLoading: logsLoading, refetch: refetchLogs } = useQuery<AdminActivityLog[]>({
    queryKey: ["/api/admin/activity-logs", { limit }],
    queryFn: async () => {
      const response = await fetch(`/api/admin/activity-logs?limit=${limit}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (!response.ok) throw new Error('Failed to fetch activity logs');
      return response.json();
    }
  });

  const { data: sessions = [], isLoading: sessionsLoading, refetch: refetchSessions } = useQuery<AdminSession[]>({
    queryKey: ["/api/admin/sessions"],
    queryFn: async () => {
      const response = await fetch('/api/admin/sessions', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (!response.ok) throw new Error('Failed to fetch admin sessions');
      return response.json();
    }
  });

  const { data: adminStats, isLoading: statsLoading } = useQuery<AdminStats>({
    queryKey: ["/api/admin/admin-stats"],
    queryFn: async () => {
      const response = await fetch('/api/admin/admin-stats', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (!response.ok) throw new Error('Failed to fetch admin stats');
      return response.json();
    }
  });

  // Filter activity logs
  const filteredLogs = activityLogs.filter(log => {
    const matchesSearch = log.adminName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         log.adminEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         log.resource.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesAction = actionFilter === "all" || log.action === actionFilter;
    
    return matchesSearch && matchesAction;
  });

  const getActionBadgeVariant = (action: string) => {
    switch (action) {
      case 'login': return 'default';
      case 'logout': return 'secondary';
      case 'create': return 'default';
      case 'update': return 'secondary';
      case 'delete': return 'destructive';
      case 'view': return 'outline';
      case 'reset_password': return 'destructive';
      default: return 'outline';
    }
  };

  const getResourceIcon = (resource: string) => {
    switch (resource) {
      case 'users': return Users;
      case 'activation_keys': return Shield;
      case 'notifications': return Globe;
      case 'auth': return Activity;
      default: return Activity;
    }
  };

  const StatCard = ({ 
    title, 
    value, 
    icon: Icon, 
    iconColor,
    isLoading 
  }: {
    title: string;
    value: number;
    icon: any;
    iconColor: string;
    isLoading: boolean;
  }) => (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-muted-foreground text-sm">{title}</p>
            <p className="text-2xl font-bold text-foreground">
              {isLoading ? (
                <div className="h-6 w-16 bg-muted rounded loading-skeleton" />
              ) : (
                value.toLocaleString()
              )}
            </p>
          </div>
          <div className={`w-10 h-10 ${iconColor} rounded-lg flex items-center justify-center`}>
            <Icon className="text-lg" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Admin Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Sessions"
          value={adminStats?.totalSessions || 0}
          icon={Monitor}
          iconColor="bg-blue-100 text-blue-600"
          isLoading={statsLoading}
        />
        <StatCard
          title="Active Sessions"
          value={adminStats?.activeSessions || 0}
          icon={Activity}
          iconColor="bg-green-100 text-green-600"
          isLoading={statsLoading}
        />
        <StatCard
          title="Recent Activities"
          value={adminStats?.recentActivities || 0}
          icon={Clock}
          iconColor="bg-purple-100 text-purple-600"
          isLoading={statsLoading}
        />
        <StatCard
          title="Unique Admins"
          value={adminStats?.uniqueAdmins || 0}
          icon={Users}
          iconColor="bg-orange-100 text-orange-600"
          isLoading={statsLoading}
        />
      </div>

      <Tabs defaultValue="activity" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="activity">Activity Logs</TabsTrigger>
          <TabsTrigger value="sessions">Active Sessions</TabsTrigger>
        </TabsList>
        
        <TabsContent value="activity" className="space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[200px]">
              <Label htmlFor="search">Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  id="search"
                  placeholder="Search by admin name, email, or action..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="min-w-[120px]">
              <Label htmlFor="action-filter">Action</Label>
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger id="action-filter">
                  <SelectValue placeholder="All Actions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Actions</SelectItem>
                  <SelectItem value="login">Login</SelectItem>
                  <SelectItem value="logout">Logout</SelectItem>
                  <SelectItem value="create">Create</SelectItem>
                  <SelectItem value="update">Update</SelectItem>
                  <SelectItem value="delete">Delete</SelectItem>
                  <SelectItem value="view">View</SelectItem>
                  <SelectItem value="reset_password">Reset Password</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="min-w-[100px]">
              <Label htmlFor="limit">Limit</Label>
              <Select value={limit.toString()} onValueChange={(value) => setLimit(parseInt(value))}>
                <SelectTrigger id="limit">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="25">25</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                  <SelectItem value="200">200</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button onClick={() => { refetchLogs(); refetchSessions(); }} variant="outline">
              <Activity className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>

          {/* Activity Logs Table */}
          <Card>
            <CardHeader>
              <CardTitle>Admin Activity Logs ({filteredLogs.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {logsLoading ? (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-12 bg-muted rounded loading-skeleton" />
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Admin</TableHead>
                        <TableHead>Action</TableHead>
                        <TableHead>Resource</TableHead>
                        <TableHead>Details</TableHead>
                        <TableHead>IP Address</TableHead>
                        <TableHead>Time</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredLogs.map((log) => {
                        const ResourceIcon = getResourceIcon(log.resource);
                        return (
                          <TableRow key={log.id}>
                            <TableCell>
                              <div>
                                <div className="font-medium">{log.adminName}</div>
                                <div className="text-sm text-muted-foreground">{log.adminEmail}</div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant={getActionBadgeVariant(log.action)}>
                                {log.action.replace('_', ' ')}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <ResourceIcon className="w-4 h-4 text-muted-foreground" />
                                {log.resource.replace('_', ' ')}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="space-y-1">
                                {log.details?.device && (
                                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                    <Smartphone className="w-3 h-3" />
                                    {log.details.device} • {log.details.browser} • {log.details.os}
                                  </div>
                                )}
                                {log.details?.method && (
                                  <div className="text-sm text-muted-foreground">
                                    {log.details.method} {log.details.path}
                                  </div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {log.ipAddress}
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              <div className="space-y-1">
                                <div>{format(new Date(log.createdAt), 'MMM dd, HH:mm')}</div>
                                <div className="text-xs">{formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}</div>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                  
                  {filteredLogs.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No activity logs found</p>
                      {searchQuery && <p className="text-sm">Try adjusting your search criteria</p>}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sessions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Active Admin Sessions ({sessions.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {sessionsLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-16 bg-muted rounded loading-skeleton" />
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Admin</TableHead>
                        <TableHead>Device Info</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>IP Address</TableHead>
                        <TableHead>Last Activity</TableHead>
                        <TableHead>Session Started</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sessions.map((session) => (
                        <TableRow key={session.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                              <div>Session {session.id.slice(0, 8)}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <Smartphone className="w-4 h-4 text-muted-foreground" />
                                <span>{session.device}</span>
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {session.browser} on {session.os}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              {session.city ? `${session.city}, ${session.country}` : 'Unknown'}
                            </div>
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {session.ipAddress}
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <div>{format(new Date(session.lastActivity), 'MMM dd, HH:mm')}</div>
                              <div className="text-xs text-muted-foreground">
                                {formatDistanceToNow(new Date(session.lastActivity), { addSuffix: true })}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <div>{format(new Date(session.createdAt), 'MMM dd, HH:mm')}</div>
                              <div className="text-xs text-muted-foreground">
                                {formatDistanceToNow(new Date(session.createdAt), { addSuffix: true })}
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  
                  {sessions.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Monitor className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No active admin sessions</p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}