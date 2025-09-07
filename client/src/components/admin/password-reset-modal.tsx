import { useState } from "react";
import { Eye, EyeOff, Copy, Check, RefreshCw, Lock, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import type { User } from "@shared/schema";

interface PasswordResetModalProps {
  user: User | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (userId: string, password?: string) => void;
  isLoading: boolean;
  generatedPassword?: string;
}

export function PasswordResetModal({
  user,
  open,
  onOpenChange,
  onConfirm,
  isLoading,
  generatedPassword
}: PasswordResetModalProps) {
  const { toast } = useToast();
  const [resetMethod, setResetMethod] = useState<"auto" | "manual">("auto");
  const [customPassword, setCustomPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirmSecurity, setConfirmSecurity] = useState(false);

  const generateRandomPassword = () => {
    const length = 12;
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%";
    let password = "";
    
    // Ensure at least one of each type
    password += "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[Math.floor(Math.random() * 26)]; // uppercase
    password += "abcdefghijklmnopqrstuvwxyz"[Math.floor(Math.random() * 26)]; // lowercase
    password += "0123456789"[Math.floor(Math.random() * 10)]; // number
    password += "!@#$%"[Math.floor(Math.random() * 5)]; // special
    
    // Fill the rest
    for (let i = password.length; i < length; i++) {
      password += charset[Math.floor(Math.random() * charset.length)];
    }
    
    // Shuffle the password
    return password.split('').sort(() => Math.random() - 0.5).join('');
  };

  const handleGeneratePassword = () => {
    const newPassword = generateRandomPassword();
    setCustomPassword(newPassword);
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast({
        title: "Copied!",
        description: "Password copied to clipboard",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy to clipboard",
        variant: "destructive",
      });
    }
  };

  const handleConfirm = () => {
    if (!user) return;

    if (resetMethod === "manual" && !customPassword.trim()) {
      toast({
        title: "Error",
        description: "Please enter a password",
        variant: "destructive",
      });
      return;
    }

    if (!confirmSecurity) {
      toast({
        title: "Security Confirmation Required",
        description: "Please confirm you understand the security implications",
        variant: "destructive",
      });
      return;
    }

    onConfirm(user.id, resetMethod === "manual" ? customPassword : undefined);
  };

  const handleClose = () => {
    setResetMethod("auto");
    setCustomPassword("");
    setShowPassword(false);
    setCopied(false);
    setConfirmSecurity(false);
    onOpenChange(false);
  };

  const passwordToShow = generatedPassword || customPassword;
  const isManualMode = resetMethod === "manual";

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Lock className="w-5 h-5" />
            <span>Reset Password</span>
          </DialogTitle>
          <DialogDescription>
            Reset the password for <strong>{user?.fullName}</strong> ({user?.email})
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Reset Method Selection */}
          {!generatedPassword && (
            <div>
              <Label className="text-base font-medium">Reset Method</Label>
              <RadioGroup
                value={resetMethod}
                onValueChange={(value: "auto" | "manual") => setResetMethod(value)}
                className="mt-2"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="auto" id="auto" />
                  <Label htmlFor="auto" className="flex-1">
                    <div>
                      <p className="font-medium">Auto-generate password</p>
                      <p className="text-sm text-muted-foreground">
                        System will create a secure random password
                      </p>
                    </div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="manual" id="manual" />
                  <Label htmlFor="manual" className="flex-1">
                    <div>
                      <p className="font-medium">Set custom password</p>
                      <p className="text-sm text-muted-foreground">
                        You choose the temporary password
                      </p>
                    </div>
                  </Label>
                </div>
              </RadioGroup>
            </div>
          )}

          {/* Manual Password Input */}
          {isManualMode && !generatedPassword && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Custom Password</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleGeneratePassword}
                  className="text-xs"
                >
                  <RefreshCw className="w-3 h-3 mr-1" />
                  Generate
                </Button>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={customPassword}
                  onChange={(e) => setCustomPassword(e.target.value)}
                  placeholder="Enter password..."
                  className="pr-10"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Password should be at least 8 characters with mixed case, numbers, and symbols
              </p>
            </div>
          )}

          {/* Generated Password Display */}
          {generatedPassword && (
            <Card>
              <CardContent className="p-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-base font-medium">Generated Password</Label>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(generatedPassword)}
                      className="text-xs"
                    >
                      {copied ? (
                        <Check className="w-3 h-3 mr-1" />
                      ) : (
                        <Copy className="w-3 h-3 mr-1" />
                      )}
                      {copied ? "Copied!" : "Copy"}
                    </Button>
                  </div>
                  <div className="relative">
                    <Input
                      value={generatedPassword}
                      readOnly
                      type={showPassword ? "text" : "password"}
                      className="font-mono text-lg bg-gray-50 pr-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <div className="flex items-start space-x-2">
                      <AlertTriangle className="w-4 h-4 text-blue-600 mt-0.5" />
                      <div className="text-sm text-blue-800">
                        <p className="font-medium">Important:</p>
                        <ul className="mt-1 space-y-1 text-xs">
                          <li>• User has been notified via in-app notification</li>
                          <li>• Password should be shared securely</li>
                          <li>• User must change this password on first login</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Security Confirmation */}
          {!generatedPassword && (
            <div className="flex items-start space-x-2 p-3 bg-orange-50 border border-orange-200 rounded-lg">
              <div className="flex items-center h-5">
                <Switch
                  id="security-confirm"
                  checked={confirmSecurity}
                  onCheckedChange={setConfirmSecurity}
                />
              </div>
              <div className="text-sm text-orange-800">
                <Label htmlFor="security-confirm" className="font-medium cursor-pointer">
                  I understand the security implications
                </Label>
                <p className="text-xs mt-1">
                  The user will be notified and must change this password immediately.
                  Share the password through a secure channel.
                </p>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isLoading}>
            {generatedPassword ? "Close" : "Cancel"}
          </Button>
          {!generatedPassword && (
            <Button
              onClick={handleConfirm}
              disabled={isLoading || !confirmSecurity}
              className="bg-orange-600 hover:bg-orange-700"
            >
              {isLoading ? "Resetting..." : "Reset Password"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}