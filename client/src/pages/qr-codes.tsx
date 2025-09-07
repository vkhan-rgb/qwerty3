import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/layout/header";
import { useLanguage } from "@/contexts/language-provider";
import { QRCodeTable } from "@/components/qr/qr-code-table";
import { Card, CardContent } from "@/components/ui/card";
import type { QrCode } from "@shared/schema";

export default function QRCodes() {
  const { t } = useLanguage();
  const { data: qrCodes = [], isLoading } = useQuery<QrCode[]>({
    queryKey: ["/api/qr-codes"],
  });

  return (
    <div className="h-full flex flex-col">
      <Header 
        title={t("qr.title")} 
        description={t("qr.description")} 
      />
      
      <main className="flex-1 overflow-auto p-6">
        <Card>
          <CardContent className="p-6">
            <QRCodeTable qrCodes={qrCodes} isLoading={isLoading} />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
