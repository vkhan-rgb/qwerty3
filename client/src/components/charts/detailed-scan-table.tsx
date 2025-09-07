import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  Globe, 
  Monitor, 
  Smartphone, 
  Tablet,
  MapPin,
  Link,
  Calendar
} from "lucide-react";

interface ScanData {
  id: string;
  qrCodeId: string;
  qrCodeName: string;
  qrCodeUrl: string;
  ipAddress: string;
  userAgent: string;
  country: string;
  city: string;
  device: string;
  browser: string;
  os: string;
  referer?: string;
  scannedAt: string;
}

interface ScanResponse {
  scans: ScanData[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function DetailedScanTable() {
  const [timeRange, setTimeRange] = useState("7d");
  const [page, setPage] = useState(1);
  const limit = 25;

  const { data: scanData, isLoading } = useQuery<ScanResponse>({
    queryKey: [`/api/analytics/scans/${timeRange}`, page, limit],
    queryFn: async () => {
      const response = await fetch(`/api/analytics/scans/${timeRange}?page=${page}&limit=${limit}`, {
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to fetch scan data');
      return response.json();
    },
    retry: false,
  });

  const getDeviceIcon = (device: string) => {
    switch (device?.toLowerCase()) {
      case 'mobile':
        return <Smartphone className="w-4 h-4" />;
      case 'tablet':
        return <Tablet className="w-4 h-4" />;
      default:
        return <Monitor className="w-4 h-4" />;
    }
  };

  const getDeviceColor = (device: string) => {
    switch (device?.toLowerCase()) {
      case 'mobile':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'tablet':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getBrowserColor = (browser: string) => {
    switch (browser?.toLowerCase()) {
      case 'chrome':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'firefox':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
      case 'safari':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'edge':
        return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const isToday = date.toDateString() === today.toDateString();
    const isYesterday = date.toDateString() === yesterday.toDateString();

    const timeFormat = date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });

    if (isToday) {
      return `Today at ${timeFormat}`;
    } else if (isYesterday) {
      return `Yesterday at ${timeFormat}`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
    }
  };

  const scans = scanData?.scans || [];
  const total = scanData?.total || 0;
  const totalPages = scanData?.totalPages || 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Recent Scan Activity
          </CardTitle>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 3 months</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="text-sm text-muted-foreground">
          Showing {scans.length} of {total.toLocaleString()} total scans
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : scans.length === 0 ? (
          <div className="text-center py-12">
            <Globe className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">No scans found</h3>
            <p className="text-muted-foreground">No QR code scans in the selected time period.</p>
          </div>
        ) : (
          <>
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>QR Code</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Device & Browser</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {scans.map((scan) => (
                    <TableRow key={scan.id}>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium text-sm">{scan.qrCodeName}</div>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Link className="w-3 h-3" />
                            <span className="truncate max-w-48">
                              {scan.qrCodeUrl.length > 50 
                                ? `${scan.qrCodeUrl.slice(0, 50)}...` 
                                : scan.qrCodeUrl}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-sm">
                            <Globe className="w-3 h-3" />
                            <span>{scan.country}</span>
                          </div>
                          {scan.city && scan.city !== 'Unknown' && (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <MapPin className="w-3 h-3" />
                              <span>{scan.city}</span>
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-2">
                          <Badge 
                            variant="secondary" 
                            className={`${getDeviceColor(scan.device)} flex items-center gap-1 w-fit`}
                          >
                            {getDeviceIcon(scan.device)}
                            <span className="text-xs">{scan.device}</span>
                          </Badge>
                          <Badge 
                            variant="secondary" 
                            className={`${getBrowserColor(scan.browser)} text-xs w-fit`}
                          >
                            {scan.browser}
                          </Badge>
                          {scan.os && scan.os !== 'Other' && (
                            <div className="text-xs text-muted-foreground">{scan.os}</div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm">
                          <Calendar className="w-3 h-3 text-muted-foreground" />
                          <span>{formatDateTime(scan.scannedAt)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1 text-xs text-muted-foreground">
                          <div>IP: {scan.ipAddress?.slice(0, 15) || 'Unknown'}</div>
                          {scan.referer && (
                            <div className="truncate max-w-32" title={scan.referer}>
                              From: {new URL(scan.referer).hostname}
                            </div>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-4">
                <div className="text-sm text-muted-foreground">
                  Page {page} of {totalPages}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page <= 1}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page >= totalPages}
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}