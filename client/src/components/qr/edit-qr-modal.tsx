import { useState, useRef, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { QrCode } from "@shared/schema";
import QRCodeStyling from "qr-code-styling";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Info, Upload, Palette, QrCode as QrIcon, Download } from "lucide-react";

const updateQRSchema = z.object({
  name: z.string().min(1, "Name is required"),
  destinationUrl: z.string().url("Please enter a valid URL"),
  category: z.string().optional(),
  logo: z.string().optional(),
  
  // Основной паттерн
  dotsColor: z.string().optional(),
  dotsType: z.enum(["square", "rounded", "classy", "classy-rounded", "extra-rounded", "dots"]).optional(),
  
  // Фон
  backgroundColorSolid: z.string().optional(),
  backgroundGradientType: z.enum(["linear", "radial"]).optional(),
  backgroundGradientColor1: z.string().optional(),
  backgroundGradientColor2: z.string().optional(),
  
  // Внешние узоры глаза
  cornerSquareColor: z.string().optional(),
  cornerSquareType: z.enum(["square", "extra-rounded", "dot"]).optional(),
  cornerSquareGradientType: z.enum(["linear", "radial"]).optional(),
  cornerSquareGradientColor1: z.string().optional(),
  cornerSquareGradientColor2: z.string().optional(),
  
  // Внутренние узоры глаза
  cornerDotColor: z.string().optional(),
  cornerDotType: z.enum(["square", "dot", "rounded"]).optional(),
  cornerDotGradientType: z.enum(["linear", "radial"]).optional(),
  cornerDotGradientColor1: z.string().optional(),
  cornerDotGradientColor2: z.string().optional(),
  
  // Настройки исправления ошибок
  errorCorrectionLevel: z.enum(["L", "M", "Q", "H"]).optional(),
  
  // Настройки логотипа
  logoSize: z.number().optional(),
  logoBackgroundColor: z.string().optional(),
  logoMargin: z.number().optional(),
  removeLogoBg: z.boolean().optional(),
  
  // Размеры
  width: z.number().optional(),
  height: z.number().optional(),
  margin: z.number().optional(),
});

type UpdateQRData = z.infer<typeof updateQRSchema>;

interface EditQRModalProps {
  qrCode: QrCode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditQRModal({ qrCode, open, onOpenChange }: EditQRModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const previewRef = useRef<HTMLDivElement>(null);
  const [previewQRCode, setPreviewQRCode] = useState<QRCodeStyling | null>(null);

  const form = useForm<UpdateQRData>({
    resolver: zodResolver(updateQRSchema),
    defaultValues: {
      name: qrCode.name,
      destinationUrl: qrCode.destinationUrl,
      category: qrCode.category || "",
      logo: qrCode.logo || "",
      dotsColor: qrCode.dotsColor || "#000000",
      dotsType: qrCode.dotsType || "square",
      backgroundColorSolid: qrCode.backgroundColorSolid || "#FFFFFF",
      backgroundGradientType: qrCode.backgroundGradientType || "linear",
      backgroundGradientColor1: qrCode.backgroundGradientColor1 || "#FFFFFF",
      backgroundGradientColor2: qrCode.backgroundGradientColor2 || "#000000",
      cornerSquareColor: qrCode.cornerSquareColor || "#000000",
      cornerSquareType: qrCode.cornerSquareType || "square",
      cornerSquareGradientType: qrCode.cornerSquareGradientType || "linear",
      cornerSquareGradientColor1: qrCode.cornerSquareGradientColor1 || "#000000",
      cornerSquareGradientColor2: qrCode.cornerSquareGradientColor2 || "#000000",
      cornerDotColor: qrCode.cornerDotColor || "#000000",
      cornerDotType: qrCode.cornerDotType || "square",
      cornerDotGradientType: qrCode.cornerDotGradientType || "linear",
      cornerDotGradientColor1: qrCode.cornerDotGradientColor1 || "#000000",
      cornerDotGradientColor2: qrCode.cornerDotGradientColor2 || "#000000",
      errorCorrectionLevel: qrCode.errorCorrectionLevel || "M",
      logoSize: qrCode.logoSize || 50,
      logoBackgroundColor: qrCode.logoBackgroundColor || "#FFFFFF",
      logoMargin: qrCode.logoMargin || 0,
      removeLogoBg: qrCode.removeLogoBg || false,
      width: qrCode.width || 300,
      height: qrCode.height || 300,
      margin: qrCode.margin || 0,
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: UpdateQRData) => {
      return await apiRequest("PATCH", `/api/qr-codes/${qrCode.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/qr-codes"] });
      onOpenChange(false);
      form.reset();
      toast({
        title: "Success",
        description: "QR code updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to update QR code",
        variant: "destructive",
      });
    },
  });

  const formData = form.watch();

  const generatePreview = () => {
    if (!previewRef.current) return;
    
    const shortUrl = `${window.location.origin}/qr/${qrCode.shortCode}`;
    
    const qrCodeOptions = {
      width: 200,
      height: 200,
      type: "svg" as const,
      data: shortUrl,
      image: formData.logo || undefined,
      margin: formData.margin || 0,
      qrOptions: {
        mode: "Byte" as const,
        errorCorrectionLevel: formData.errorCorrectionLevel || "M" as const,
      },
      imageOptions: {
        hideBackgroundDots: formData.removeLogoBg || false,
        imageSize: (formData.logoSize || 50) / 100,
        margin: formData.logoMargin || 0,
        crossOrigin: "anonymous" as const,
      },
      dotsOptions: {
        color: formData.dotsColor || "#000000",
        type: formData.dotsType || "square" as const,
      },
      backgroundOptions: {
        color: formData.backgroundColorSolid || "#FFFFFF",
      },
      cornersSquareOptions: {
        color: formData.cornerSquareColor || "#000000",
        type: formData.cornerSquareType || "square" as const,
      },
      cornersDotOptions: {
        color: formData.cornerDotColor || "#000000",
        type: formData.cornerDotType || "square" as const,
      }
    };

    if (previewQRCode) {
      previewQRCode.update(qrCodeOptions);
    } else {
      const qrCodeStyling = new QRCodeStyling(qrCodeOptions);
      qrCodeStyling.append(previewRef.current);
      setPreviewQRCode(qrCodeStyling);
    }
  };

  useEffect(() => {
    if (open) {
      generatePreview();
    }
  }, [open, formData]);

  const onSubmit = (data: UpdateQRData) => {
    updateMutation.mutate(data);
  };

  const downloadPreview = () => {
    if (previewQRCode) {
      previewQRCode.download({
        name: `${formData.name}-preview`,
        extension: "png"
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <QrIcon className="w-5 h-5" />
            Edit QR Code: {qrCode.name}
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Preview Section */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Preview</h3>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={downloadPreview}
                disabled={!previewQRCode}
              >
                <Download className="w-4 h-4 mr-2" />
                Download Preview
              </Button>
            </div>
            <Card className="p-6 bg-muted/50 flex items-center justify-center min-h-[250px]">
              <div 
                ref={previewRef} 
                className="flex items-center justify-center"
                data-testid="qr-preview"
              />
            </Card>
          </div>

          {/* Form Section */}
          <div>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <Tabs defaultValue="basic" className="w-full">
                  <TabsList className="grid w-full grid-cols-5">
                    <TabsTrigger value="basic">Basic</TabsTrigger>
                    <TabsTrigger value="pattern">Pattern</TabsTrigger>
                    <TabsTrigger value="eyes">Eyes</TabsTrigger>
                    <TabsTrigger value="background">Background</TabsTrigger>
                    <TabsTrigger value="logo">Logo</TabsTrigger>
                  </TabsList>

                  {/* Basic Tab */}
                  <TabsContent value="basic" className="space-y-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Name</FormLabel>
                          <FormControl>
                            <Input placeholder="My QR Code" {...field} data-testid="input-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="destinationUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Destination URL</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="https://example.com"
                              type="url"
                              {...field}
                              data-testid="input-url"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category (Optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="Business, Social, etc." {...field} data-testid="input-category" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="errorCorrectionLevel"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Error Correction Level</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-error-correction">
                                <SelectValue placeholder="Select level" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="L">Low (~7%)</SelectItem>
                              <SelectItem value="M">Medium (~15%)</SelectItem>
                              <SelectItem value="Q">Quartile (~25%)</SelectItem>
                              <SelectItem value="H">High (~30%)</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </TabsContent>

                  {/* Pattern Tab */}
                  <TabsContent value="pattern" className="space-y-4">
                    <FormField
                      control={form.control}
                      name="dotsColor"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Dots Color</FormLabel>
                          <FormControl>
                            <div className="flex gap-2">
                              <Input
                                type="color"
                                className="w-16 h-10 p-1 border rounded cursor-pointer"
                                {...field}
                                data-testid="input-dots-color"
                              />
                              <Input
                                type="text"
                                placeholder="#000000"
                                {...field}
                                className="flex-1"
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="dotsType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Dots Style</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-dots-type">
                                <SelectValue placeholder="Select style" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="square">Square</SelectItem>
                              <SelectItem value="rounded">Rounded</SelectItem>
                              <SelectItem value="classy">Classy</SelectItem>
                              <SelectItem value="classy-rounded">Classy Rounded</SelectItem>
                              <SelectItem value="extra-rounded">Extra Rounded</SelectItem>
                              <SelectItem value="dots">Dots</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </TabsContent>

                  {/* Eyes Tab */}
                  <TabsContent value="eyes" className="space-y-4">
                    <div className="space-y-4">
                      <h4 className="font-medium">Outer Eye (Corner Squares)</h4>
                      
                      <FormField
                        control={form.control}
                        name="cornerSquareColor"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Corner Square Color</FormLabel>
                            <FormControl>
                              <div className="flex gap-2">
                                <Input
                                  type="color"
                                  className="w-16 h-10 p-1 border rounded cursor-pointer"
                                  {...field}
                                  data-testid="input-corner-square-color"
                                />
                                <Input
                                  type="text"
                                  placeholder="#000000"
                                  {...field}
                                  className="flex-1"
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="cornerSquareType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Corner Square Style</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-corner-square-type">
                                  <SelectValue placeholder="Select style" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="square">Square</SelectItem>
                                <SelectItem value="extra-rounded">Extra Rounded</SelectItem>
                                <SelectItem value="dot">Dot</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="space-y-4">
                      <h4 className="font-medium">Inner Eye (Corner Dots)</h4>
                      
                      <FormField
                        control={form.control}
                        name="cornerDotColor"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Corner Dot Color</FormLabel>
                            <FormControl>
                              <div className="flex gap-2">
                                <Input
                                  type="color"
                                  className="w-16 h-10 p-1 border rounded cursor-pointer"
                                  {...field}
                                  data-testid="input-corner-dot-color"
                                />
                                <Input
                                  type="text"
                                  placeholder="#000000"
                                  {...field}
                                  className="flex-1"
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="cornerDotType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Corner Dot Style</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-corner-dot-type">
                                  <SelectValue placeholder="Select style" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="square">Square</SelectItem>
                                <SelectItem value="rounded">Rounded</SelectItem>
                                <SelectItem value="dot">Dot</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </TabsContent>

                  {/* Background Tab */}
                  <TabsContent value="background" className="space-y-4">
                    <FormField
                      control={form.control}
                      name="backgroundColorSolid"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Background Color</FormLabel>
                          <FormControl>
                            <div className="flex gap-2">
                              <Input
                                type="color"
                                className="w-16 h-10 p-1 border rounded cursor-pointer"
                                {...field}
                                data-testid="input-background-color"
                              />
                              <Input
                                type="text"
                                placeholder="#FFFFFF"
                                {...field}
                                className="flex-1"
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="width"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Width (px)</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="100"
                                max="2000"
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value))}
                                data-testid="input-width"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="height"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Height (px)</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="100"
                                max="2000"
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value))}
                                data-testid="input-height"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="margin"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Margin</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="0"
                              max="50"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value))}
                              data-testid="input-margin"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </TabsContent>

                  {/* Logo Tab */}
                  <TabsContent value="logo" className="space-y-4">
                    <FormField
                      control={form.control}
                      name="logo"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Logo URL</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="https://example.com/logo.png"
                              type="url"
                              {...field}
                              data-testid="input-logo-url"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="logoSize"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Logo Size (%)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="10"
                              max="100"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value))}
                              data-testid="input-logo-size"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="logoBackgroundColor"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Logo Background Color</FormLabel>
                          <FormControl>
                            <div className="flex gap-2">
                              <Input
                                type="color"
                                className="w-16 h-10 p-1 border rounded cursor-pointer"
                                {...field}
                                data-testid="input-logo-bg-color"
                              />
                              <Input
                                type="text"
                                placeholder="#FFFFFF"
                                {...field}
                                className="flex-1"
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="logoMargin"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Logo Margin</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="0"
                              max="20"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value))}
                              data-testid="input-logo-margin"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="removeLogoBg"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">
                              Remove Logo Background
                            </FormLabel>
                            <div className="text-[0.8rem] text-muted-foreground">
                              Hide QR dots behind logo
                            </div>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="switch-remove-logo-bg"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </TabsContent>
                </Tabs>

                <div className="flex justify-end gap-3 pt-4 border-t">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => onOpenChange(false)}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={updateMutation.isPending}
                    data-testid="button-update"
                  >
                    {updateMutation.isPending ? "Updating..." : "Update QR Code"}
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}