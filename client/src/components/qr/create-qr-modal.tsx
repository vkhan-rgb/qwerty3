import { useState, useRef, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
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
import { Info, Upload, Palette, QrCode as QrIcon, Download } from "lucide-react";

const createQRSchema = z.object({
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

type CreateQRData = z.infer<typeof createQRSchema>;

interface CreateQRModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateQRModal({ open, onOpenChange }: CreateQRModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const [previewQRCode, setPreviewQRCode] = useState<QRCodeStyling | null>(null);

  const form = useForm<CreateQRData>({
    resolver: zodResolver(createQRSchema),
    defaultValues: {
      name: "",
      destinationUrl: "",
      category: "",
      logo: "",
      
      // Основной паттерн
      dotsColor: "#000000",
      dotsType: "square",
      
      // Фон
      backgroundColorSolid: "#FFFFFF",
      backgroundGradientType: "linear",
      backgroundGradientColor1: "#FFFFFF",
      backgroundGradientColor2: "#000000",
      
      // Внешние узоры глаза
      cornerSquareColor: "#000000",
      cornerSquareType: "square",
      cornerSquareGradientType: "linear",
      cornerSquareGradientColor1: "#000000",
      cornerSquareGradientColor2: "#000000",
      
      // Внутренние узоры глаза
      cornerDotColor: "#000000",
      cornerDotType: "square",
      cornerDotGradientType: "linear",
      cornerDotGradientColor1: "#000000",
      cornerDotGradientColor2: "#000000",
      
      // Настройки
      errorCorrectionLevel: "M",
      logoSize: 50,
      logoBackgroundColor: "#FFFFFF",
      logoMargin: 0,
      removeLogoBg: false,
      width: 300,
      height: 300,
      margin: 0,
    },
  });

  const formData = form.watch();

  const generatePreview = () => {
    if (!previewRef.current || !formData.destinationUrl) return;
    
    const qrCodeOptions = {
      width: 200,
      height: 200,
      type: "svg" as const,
      data: formData.destinationUrl,
      image: logoPreview || undefined,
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
  }, [open, formData, logoPreview]);

  const downloadPreview = () => {
    if (previewQRCode) {
      previewQRCode.download({
        name: `${formData.name || 'qr-code'}-preview`,
        extension: "png"
      });
    }
  };

  const handleLogoUpload = (file: File) => {
    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please choose a file smaller than 2MB",
        variant: "destructive",
      });
      return;
    }
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please upload a valid image file",
        variant: "destructive",
      });
      return;
    }
    
    setLogoFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      setLogoPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const createMutation = useMutation({
    mutationFn: async (data: CreateQRData) => {
      let logoBase64 = "";
      if (logoFile) {
        logoBase64 = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.readAsDataURL(logoFile);
        });
      }
      
      const requestData = {
        ...data,
        logo: logoBase64,
      };
      
      const response = await apiRequest("POST", "/api/qr-codes", requestData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/qr-codes"] });
      queryClient.invalidateQueries({ queryKey: ["/api/analytics/dashboard"] });
      toast({
        title: "Success",
        description: "QR code created successfully!",
      });
      form.reset();
      onOpenChange(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create QR code",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: CreateQRData) => {
    createMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle data-testid="modal-title">Create New QR Code</DialogTitle>
        </DialogHeader>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form Section */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="basic" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="basic" className="flex items-center gap-1 text-xs">
              <QrIcon className="w-3 h-3" />
              Основное
            </TabsTrigger>
            <TabsTrigger value="pattern" className="flex items-center gap-1 text-xs">
              <Palette className="w-3 h-3" />
              Паттерн
            </TabsTrigger>
            <TabsTrigger value="eyes" className="flex items-center gap-1 text-xs">
              <QrIcon className="w-3 h-3" />
              Глаза
            </TabsTrigger>
            <TabsTrigger value="background" className="flex items-center gap-1 text-xs">
              <Palette className="w-3 h-3" />
              Фон
            </TabsTrigger>
            <TabsTrigger value="logo" className="flex items-center gap-1 text-xs">
              <Upload className="w-3 h-3" />
              Логотип
            </TabsTrigger>
          </TabsList>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="mt-4">
              <TabsContent value="basic" className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>QR Code Name</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter a descriptive name" 
                          {...field} 
                          data-testid="input-qr-name"
                        />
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
                          type="url" 
                          placeholder="https://example.com" 
                          {...field} 
                          data-testid="input-destination-url"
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
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-category">
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="marketing">Marketing</SelectItem>
                          <SelectItem value="product">Product</SelectItem>
                          <SelectItem value="event">Event</SelectItem>
                          <SelectItem value="contact">Contact</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="bg-muted rounded-lg p-4">
                  <div className="flex items-center space-x-3">
                    <Info className="text-primary w-5 h-5" />
                    <div>
                      <p className="text-sm font-medium text-foreground">Dynamic QR Code</p>
                      <p className="text-xs text-muted-foreground">
                        You can change the destination URL anytime without regenerating the QR code.
                      </p>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="pattern" className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium">Основной паттерн</Label>
                    <div className="grid grid-cols-2 gap-4 mt-2">
                      <FormField
                        control={form.control}
                        name="dotsColor"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Цвет точек</FormLabel>
                            <FormControl>
                              <div className="flex space-x-2">
                                <Input 
                                  type="color" 
                                  {...field}
                                  value={field.value || "#000000"}
                                  className="w-16 h-10 p-1 border rounded"
                                />
                                <Input 
                                  placeholder="#000000" 
                                  {...field}
                                  value={field.value || ""}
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
                            <FormLabel>Стиль точек</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Выбрать стиль" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="square">Квадратные</SelectItem>
                                <SelectItem value="rounded">Скругленные</SelectItem>
                                <SelectItem value="classy">Элегантные</SelectItem>
                                <SelectItem value="classy-rounded">Элегантные скругленные</SelectItem>
                                <SelectItem value="extra-rounded">Сильно скругленные</SelectItem>
                                <SelectItem value="dots">Точки</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  <div>
                    <Label className="text-sm font-medium">Уровень считываемости (исправления ошибок)</Label>
                    <FormField
                      control={form.control}
                      name="errorCorrectionLevel"
                      render={({ field }) => (
                        <FormItem className="mt-2">
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Выбрать уровень" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="L">Наименьший - менее загроможденный узор</SelectItem>
                              <SelectItem value="M">Средний - сбалансированный узор</SelectItem>
                              <SelectItem value="Q">Высокий - оптимально устойчивый к повреждениям</SelectItem>
                              <SelectItem value="H">Лучший - максимально устойчивый к повреждениям</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="eyes" className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium">Внешние узоры глаза</Label>
                    <div className="grid grid-cols-2 gap-4 mt-2">
                      <FormField
                        control={form.control}
                        name="cornerSquareColor"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Цвет</FormLabel>
                            <FormControl>
                              <div className="flex space-x-2">
                                <Input 
                                  type="color" 
                                  {...field}
                                  value={field.value || "#000000"}
                                  className="w-16 h-10 p-1 border rounded"
                                />
                                <Input 
                                  placeholder="#000000" 
                                  {...field}
                                  value={field.value || ""}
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
                            <FormLabel>Стиль</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Выбрать стиль" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="square">Квадратные</SelectItem>
                                <SelectItem value="extra-rounded">Скругленные</SelectItem>
                                <SelectItem value="dot">Точки</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  <div>
                    <Label className="text-sm font-medium">Внутренние узоры глаза</Label>
                    <div className="grid grid-cols-2 gap-4 mt-2">
                      <FormField
                        control={form.control}
                        name="cornerDotColor"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Цвет</FormLabel>
                            <FormControl>
                              <div className="flex space-x-2">
                                <Input 
                                  type="color" 
                                  {...field}
                                  value={field.value || "#000000"}
                                  className="w-16 h-10 p-1 border rounded"
                                />
                                <Input 
                                  placeholder="#000000" 
                                  {...field}
                                  value={field.value || ""}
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
                            <FormLabel>Стиль</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Выбрать стиль" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="square">Квадратные</SelectItem>
                                <SelectItem value="rounded">Закругленные</SelectItem>
                                <SelectItem value="dot">Точки</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="background" className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium">Фон</Label>
                    <div className="grid grid-cols-1 gap-4 mt-2">
                      <FormField
                        control={form.control}
                        name="backgroundColorSolid"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Цвет фона</FormLabel>
                            <FormControl>
                              <div className="flex space-x-2">
                                <Input 
                                  type="color" 
                                  {...field}
                                  value={field.value || "#FFFFFF"}
                                  className="w-16 h-10 p-1 border rounded"
                                />
                                <Input 
                                  placeholder="#FFFFFF" 
                                  {...field}
                                  value={field.value || ""}
                                  className="flex-1"
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="logo" className="space-y-4">
                <div className="space-y-4">
                  <Label>Загрузить логотип</Label>
                  <Card className="border-2 border-dashed border-muted-foreground/25 p-6">
                    <div className="text-center">
                      {logoPreview ? (
                        <div className="space-y-4">
                          <img 
                            src={logoPreview} 
                            alt="Logo preview" 
                            className="w-24 h-24 object-contain mx-auto rounded"
                          />
                          <Button 
                            type="button" 
                            variant="outline" 
                            onClick={() => {
                              setLogoFile(null);
                              setLogoPreview(null);
                            }}
                          >
                            Удалить логотип
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <Upload className="w-12 h-12 text-muted-foreground mx-auto" />
                          <div>
                            <p className="text-sm font-medium">Загрузить логотип</p>
                            <p className="text-xs text-muted-foreground">
                              PNG, JPG до 2MB. Лучший результат с квадратными изображениями.
                            </p>
                          </div>
                          <input
                            type="file"
                            ref={fileInputRef}
                            className="hidden"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleLogoUpload(file);
                            }}
                          />
                          <Button 
                            type="button" 
                            variant="outline" 
                            onClick={() => fileInputRef.current?.click()}
                          >
                            Выбрать файл
                          </Button>
                        </div>
                      )}
                    </div>
                  </Card>
                  
                  {logoPreview && (
                    <div className="space-y-4">
                      <FormField
                        control={form.control}
                        name="logoSize"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Размер логотипа: {field.value}%</FormLabel>
                            <FormControl>
                              <input
                                type="range"
                                min={10}
                                max={100}
                                step={5}
                                value={field.value || 50}
                                onChange={(e) => field.onChange(parseInt(e.target.value))}
                                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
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
                            <FormLabel>Фон логотипа</FormLabel>
                            <FormControl>
                              <div className="flex space-x-2">
                                <Input 
                                  type="color" 
                                  {...field}
                                  value={field.value || "#FFFFFF"}
                                  className="w-16 h-10 p-1 border rounded"
                                />
                                <Input 
                                  placeholder="#FFFFFF" 
                                  {...field}
                                  value={field.value || ""}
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
                        name="removeLogoBg"
                        render={({ field }) => (
                          <FormItem className="flex items-center space-x-3">
                            <FormControl>
                              <input
                                type="checkbox"
                                checked={field.value || false}
                                onChange={field.onChange}
                                className="w-4 h-4"
                              />
                            </FormControl>
                            <FormLabel className="text-sm">Убрать фон логотипа</FormLabel>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  )}
                  
                  <p className="text-xs text-muted-foreground">
                    Логотип будет размещен в центре QR-кода. Убедитесь, что он не мешает сканированию.
                  </p>
                </div>
              </TabsContent>

              <div className="flex space-x-3 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => onOpenChange(false)}
                  data-testid="button-cancel"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="flex-1 btn-primary"
                  disabled={createMutation.isPending}
                  data-testid="button-create"
                >
                  {createMutation.isPending ? "Creating..." : "Create QR Code"}
                </Button>
              </div>
            </form>
          </Form>
        </Tabs>
          </div>
          
          {/* Preview Section */}
          <div className="lg:col-span-1">
            <div className="sticky top-0 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Live Preview</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={downloadPreview}
                  disabled={!formData.destinationUrl}
                  className="flex items-center gap-1"
                >
                  <Download className="w-3 h-3" />
                  Download
                </Button>
              </div>
              
              <div className="flex justify-center p-4 bg-muted/20 rounded-lg border-2 border-dashed border-muted-foreground/25">
                {formData.destinationUrl ? (
                  <div ref={previewRef} className="w-48 h-48 flex items-center justify-center" />
                ) : (
                  <div className="w-48 h-48 flex items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <QrIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">Enter URL to see preview</p>
                    </div>
                  </div>
                )}
              </div>
              
              {formData.destinationUrl && (
                <div className="text-xs text-muted-foreground text-center">
                  URL: {formData.destinationUrl.length > 40 
                    ? `${formData.destinationUrl.slice(0, 40)}...` 
                    : formData.destinationUrl}
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
