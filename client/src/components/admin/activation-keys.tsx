import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import type { ActivationKey } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Copy, Key } from "lucide-react";

const generateKeySchema = z.object({
  qrCodeQuantity: z.number().min(1, "Quantity must be at least 1"),
  expirationDays: z.number().min(1, "Must be at least 1 day").optional(),
});

type GenerateKeyData = z.infer<typeof generateKeySchema>;

export function ActivationKeys() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [qrCodeQuantity, setQrCodeQuantity] = useState(10);
  const [expirationDays, setExpirationDays] = useState(30);

  const { data: activationKeys = [], isLoading } = useQuery<ActivationKey[]>({
    queryKey: ["/api/admin/activation-keys"],
  });

  const generateMutation = useMutation({
    mutationFn: async (data: { qrCodeQuantity: number; expirationDays?: number }) => {
      const expiresAt = data.expirationDays 
        ? new Date(Date.now() + data.expirationDays * 24 * 60 * 60 * 1000).toISOString()
        : undefined;
      
      const response = await apiRequest("POST", "/api/admin/activation-keys", {
        qrCodeQuantity: data.qrCodeQuantity,
        expiresAt,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/activation-keys"] });
      toast({
        title: "Success",
        description: "Activation key generated successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate activation key",
        variant: "destructive",
      });
    },
  });

  const handleGenerate = () => {
    generateMutation.mutate({
      qrCodeQuantity,
      expirationDays: expirationDays || undefined,
    });
  };

  const copyKey = (keyCode: string) => {
    navigator.clipboard.writeText(keyCode);
    toast({
      title: "Copied!",
      description: "Activation key copied to clipboard",
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Key className="w-5 h-5" />
          <span>Activation Key Management</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Generate New Key */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-muted rounded-lg">
          <div>
            <Label htmlFor="quantity">QR Code Quantity</Label>
            <Input
              id="quantity"
              type="number"
              value={qrCodeQuantity}
              onChange={(e) => setQrCodeQuantity(Number(e.target.value))}
              min="1"
              data-testid="input-qr-quantity"
            />
          </div>
          <div>
            <Label htmlFor="expiration">Expiration (Days)</Label>
            <Input
              id="expiration"
              type="number"
              value={expirationDays}
              onChange={(e) => setExpirationDays(Number(e.target.value))}
              min="1"
              placeholder="30"
              data-testid="input-expiration-days"
            />
          </div>
          <div className="flex items-end">
            <Button
              onClick={handleGenerate}
              disabled={generateMutation.isPending}
              className="w-full btn-primary"
              data-testid="button-generate-key"
            >
              <Plus className="w-4 h-4 mr-2" />
              {generateMutation.isPending ? "Generating..." : "Generate Key"}
            </Button>
          </div>
        </div>

        {/* Keys Table */}
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Activation Key</TableHead>
                <TableHead>QR Codes</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Expires</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                [...Array(3)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><div className="h-4 bg-muted rounded loading-skeleton" /></TableCell>
                    <TableCell><div className="h-4 bg-muted rounded loading-skeleton" /></TableCell>
                    <TableCell><div className="h-4 bg-muted rounded loading-skeleton" /></TableCell>
                    <TableCell><div className="h-4 bg-muted rounded loading-skeleton" /></TableCell>
                    <TableCell><div className="h-4 bg-muted rounded loading-skeleton" /></TableCell>
                    <TableCell><div className="h-4 bg-muted rounded loading-skeleton" /></TableCell>
                  </TableRow>
                ))
              ) : activationKeys.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No activation keys generated yet
                  </TableCell>
                </TableRow>
              ) : (
                activationKeys.map((key) => (
                  <TableRow key={key.id}>
                    <TableCell>
                      <code className="bg-muted px-2 py-1 rounded text-sm" data-testid={`key-code-${key.id}`}>
                        {key.keyCode}
                      </code>
                    </TableCell>
                    <TableCell>{key.qrCodeQuantity}</TableCell>
                    <TableCell>
                      <Badge variant={key.isUsed ? "secondary" : "default"}>
                        {key.isUsed ? "Used" : "Active"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {formatDistanceToNow(new Date(key.createdAt), { addSuffix: true })}
                    </TableCell>
                    <TableCell>
                      {key.expiresAt ? (
                        formatDistanceToNow(new Date(key.expiresAt), { addSuffix: true })
                      ) : (
                        "Never"
                      )}
                    </TableCell>
                    <TableCell>
                      {!key.isUsed && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyKey(key.keyCode)}
                          data-testid={`button-copy-${key.id}`}
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
