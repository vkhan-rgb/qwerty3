import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Key, Plus } from "lucide-react";

export function ActivationKeyForm() {
  const [keyCode, setKeyCode] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const activateMutation = useMutation({
    mutationFn: async (keyCode: string) => {
      const response = await apiRequest("POST", "/api/activation-keys/use", {
        keyCode: keyCode.trim(),
      });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/analytics/dashboard"] });
      toast({
        title: "Success!",
        description: "Activation key used successfully! Your QR code quota has been increased.",
      });
      setKeyCode("");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Invalid or expired activation key",
        variant: "destructive",
      });
    },
  });

  const handleActivate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyCode.trim()) {
      toast({
        title: "Error",
        description: "Please enter an activation key",
        variant: "destructive",
      });
      return;
    }
    activateMutation.mutate(keyCode);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Key className="w-5 h-5" />
          <span>Activate Key</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleActivate} className="space-y-4">
          <div>
            <Label htmlFor="activation-key">Activation Key</Label>
            <Input
              id="activation-key"
              type="text"
              value={keyCode}
              onChange={(e) => setKeyCode(e.target.value)}
              placeholder="Enter your activation key (e.g., QR-ABC123-DEF456)"
              data-testid="input-activation-key"
            />
          </div>
          <Button
            type="submit"
            disabled={activateMutation.isPending || !keyCode.trim()}
            className="w-full btn-primary"
            data-testid="button-activate-key"
          >
            <Plus className="w-4 h-4 mr-2" />
            {activateMutation.isPending ? "Activating..." : "Activate Key"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}