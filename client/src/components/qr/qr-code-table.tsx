import { useState, useEffect, useRef, useMemo } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import QRCodeStyling from "qr-code-styling";
import type { QrCode } from "@shared/schema";
import { EditQRModal } from "./edit-qr-modal";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  MoreHorizontal, 
  Edit, 
  Download, 
  Trash2, 
  ExternalLink,
  Copy,
  Search
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface QRCodeTableProps {
  qrCodes: QrCode[];
  isLoading?: boolean;
}

const QRCodePreview = ({ qrCode }: { qrCode: QrCode }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      // Clear previous QR code
      containerRef.current.innerHTML = '';
      
      const shortUrl = `${window.location.origin}/qr/${qrCode.shortCode}`;
      
      // Configure QR Code with advanced styling options for preview (small size)
      const qrCodeOptions = {
        width: 48,
        height: 48,
        type: "svg" as const, // SVG works better for small previews
        data: shortUrl,
        image: qrCode.logo || undefined,
        margin: Math.max(qrCode.margin || 0, 1), // Minimum margin for small preview
        qrOptions: {
          mode: "Byte" as const,
          errorCorrectionLevel: qrCode.errorCorrectionLevel || "M" as const,
        },
        imageOptions: {
          hideBackgroundDots: qrCode.removeLogoBg || false,
          imageSize: Math.min((qrCode.logoSize || 50) / 100, 0.3), // Limit logo size for preview
          margin: qrCode.logoMargin || 0,
          crossOrigin: "anonymous" as const,
        },
        dotsOptions: {
          color: qrCode.dotsColor || "#000000",
          type: qrCode.dotsType || "square" as const,
        },
        backgroundOptions: {
          color: qrCode.backgroundColorSolid || "#FFFFFF",
        },
        cornersSquareOptions: {
          color: qrCode.cornerSquareColor || "#000000",
          type: qrCode.cornerSquareType || "square" as const,
        },
        cornersDotOptions: {
          color: qrCode.cornerDotColor || "#000000",
          type: qrCode.cornerDotType || "square" as const,
        }
      };

      try {
        const qrCodeStyling = new QRCodeStyling(qrCodeOptions);
        qrCodeStyling.append(containerRef.current);
        
        // Style the generated SVG to fit properly
        const svgElement = containerRef.current.querySelector('svg');
        if (svgElement) {
          svgElement.style.width = '100%';
          svgElement.style.height = '100%';
          svgElement.style.display = 'block';
        }
      } catch (error) {
        console.error('QR code preview generation failed:', error);
        // Fallback: simple placeholder
        containerRef.current.innerHTML = `
          <div style="width: 48px; height: 48px; background: #f0f0f0; display: flex; align-items: center; justify-content: center; font-size: 8px; color: #666; border-radius: 4px;">
            QR
          </div>
        `;
      }
    }
  }, [qrCode]);

  return (
    <div 
      ref={containerRef} 
      className="w-12 h-12 border border-border rounded overflow-hidden flex items-center justify-center bg-white"
    />
  );
};

export function QRCodeTable({ qrCodes, isLoading }: QRCodeTableProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editingQR, setEditingQR] = useState<QrCode | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Filter QR codes based on search query
  const filteredQrCodes = useMemo(() => {
    if (!searchQuery.trim()) return qrCodes;
    
    const query = searchQuery.toLowerCase().trim();
    return qrCodes.filter((qrCode) => 
      qrCode.name.toLowerCase().includes(query) ||
      qrCode.destinationUrl.toLowerCase().includes(query) ||
      (qrCode.category && qrCode.category.toLowerCase().includes(query))
    );
  }, [qrCodes, searchQuery]);

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/qr-codes/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/qr-codes"] });
      toast({
        title: "Success",
        description: "QR code deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete QR code",
        variant: "destructive",
      });
    },
  });

  const copyShortUrl = (shortCode: string) => {
    const url = `${window.location.origin}/qr/${shortCode}`;
    navigator.clipboard.writeText(url);
    toast({
      title: "Copied!",
      description: "Short URL copied to clipboard",
    });
  };

  const downloadQR = async (qrCode: QrCode) => {
    try {
      const shortUrl = `${window.location.origin}/qr/${qrCode.shortCode}`;
      
      // Configure QR Code with advanced styling options for download
      const qrCodeOptions = {
        width: qrCode.width || 300,
        height: qrCode.height || 300,
        type: "canvas" as const,
        data: shortUrl,
        image: qrCode.logo || undefined,
        margin: qrCode.margin || 0,
        qrOptions: {
          mode: "Byte" as const,
          errorCorrectionLevel: qrCode.errorCorrectionLevel || "M" as const,
        },
        imageOptions: {
          hideBackgroundDots: qrCode.removeLogoBg || false,
          imageSize: (qrCode.logoSize || 50) / 100,
          margin: qrCode.logoMargin || 0,
          crossOrigin: "anonymous" as const,
        },
        dotsOptions: {
          color: qrCode.dotsColor || "#000000",
          type: qrCode.dotsType || "square" as const,
        },
        backgroundOptions: {
          color: qrCode.backgroundColorSolid || "#FFFFFF",
        },
        cornersSquareOptions: {
          color: qrCode.cornerSquareColor || "#000000",
          type: qrCode.cornerSquareType || "square" as const,
        },
        cornersDotOptions: {
          color: qrCode.cornerDotColor || "#000000",
          type: qrCode.cornerDotType || "square" as const,
        }
      };

      const qrCodeStyling = new QRCodeStyling(qrCodeOptions);
      
      // Download the QR code
      qrCodeStyling.download({ 
        name: `${qrCode.name}-qr`, 
        extension: "png" 
      });
      
      toast({
        title: "Success",
        description: "QR code downloaded successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate QR code",
        variant: "destructive",
      });
    }
  };

  const downloadCanvasAsImage = (canvas: HTMLCanvasElement, name: string) => {
    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${name}-qr.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-16 bg-muted rounded-lg loading-skeleton" />
        ))}
      </div>
    );
  }

  if (qrCodes.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No QR codes yet. Create your first one!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
        <Input
          placeholder="Search QR codes by name, URL, or category..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Results count */}
      {searchQuery && (
        <p className="text-sm text-muted-foreground">
          Found {filteredQrCodes.length} of {qrCodes.length} QR codes
        </p>
      )}

      {/* No results message */}
      {searchQuery && filteredQrCodes.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No QR codes found matching "{searchQuery}"</p>
        </div>
      )}

      {/* Table */}
      {(!searchQuery || filteredQrCodes.length > 0) && (
        <div className="overflow-x-auto">
          <Table>
        <TableHeader>
          <TableRow>
            <TableHead data-testid="header-qr-code">QR Code</TableHead>
            <TableHead data-testid="header-name">Name</TableHead>
            <TableHead data-testid="header-scans">Scans</TableHead>
            <TableHead data-testid="header-status">Status</TableHead>
            <TableHead data-testid="header-created">Created</TableHead>
            <TableHead data-testid="header-actions">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredQrCodes.map((qrCode) => (
            <TableRow key={qrCode.id} className="hover:bg-accent/50">
              <TableCell>
                <QRCodePreview qrCode={qrCode} />
              </TableCell>
              <TableCell>
                <div>
                  <p className="font-medium text-foreground" data-testid={`qr-name-${qrCode.id}`}>
                    {qrCode.name}
                  </p>
                  <p className="text-sm text-muted-foreground truncate max-w-xs">
                    {qrCode.destinationUrl}
                  </p>
                  {qrCode.category && (
                    <Badge variant="secondary" className="mt-1 text-xs">
                      {qrCode.category}
                    </Badge>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <span className="font-medium" data-testid={`scan-count-${qrCode.id}`}>
                  {qrCode.scanCount.toLocaleString()}
                </span>
              </TableCell>
              <TableCell>
                <Badge variant={qrCode.isActive ? "default" : "secondary"}>
                  {qrCode.isActive ? "Active" : "Inactive"}
                </Badge>
              </TableCell>
              <TableCell>
                <span className="text-muted-foreground">
                  {formatDistanceToNow(new Date(qrCode.createdAt), { addSuffix: true })}
                </span>
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      data-testid={`actions-${qrCode.id}`}
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => copyShortUrl(qrCode.shortCode)}>
                      <Copy className="w-4 h-4 mr-2" />
                      Copy Short URL
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => window.open(qrCode.destinationUrl, '_blank')}>
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Visit URL
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setEditingQR(qrCode)}>
                      <Edit className="w-4 h-4 mr-2" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => downloadQR(qrCode)}>
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => deleteMutation.mutate(qrCode.id)}
                      className="text-destructive focus:text-destructive"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
          </Table>
        </div>
      )}
      
      {editingQR && (
        <EditQRModal
          qrCode={editingQR}
          open={!!editingQR}
          onOpenChange={(open) => !open && setEditingQR(null)}
        />
      )}
    </div>
  );
}
