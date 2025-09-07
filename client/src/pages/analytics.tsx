import { Header } from "@/components/layout/header";
import { useLanguage } from "@/contexts/language-provider";
import { ScanAnalyticsChart } from "@/components/charts/scan-analytics-chart";

export default function Analytics() {
  const { t } = useLanguage();
  return (
    <div className="h-full flex flex-col">
      <Header 
        title={t("analytics.title")} 
        description={t("analytics.description")} 
      />
      
      <main className="flex-1 overflow-auto p-6">
        <ScanAnalyticsChart />
      </main>
    </div>
  );
}
