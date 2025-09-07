import { Moon, Sun, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/contexts/theme-provider";
import { useState } from "react";
import { CreateQRModal } from "@/components/qr/create-qr-modal";
import { NotificationCenter } from "@/components/layout/notifications";
import { LanguageSwitcher } from "@/components/ui/language-switcher";

interface HeaderProps {
  title: string;
  description: string;
}

export function Header({ title, description }: HeaderProps) {
  const { theme, setTheme } = useTheme();
  const [showCreateModal, setShowCreateModal] = useState(false);

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  return (
    <>
      <header className="bg-card border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground" data-testid="page-title">
              {title}
            </h2>
            <p className="text-muted-foreground" data-testid="page-description">
              {description}
            </p>
          </div>
          <div className="flex items-center space-x-4">
            {/* Language Switcher */}
            <LanguageSwitcher />
            
            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="text-muted-foreground hover:text-foreground"
              data-testid="button-theme-toggle"
            >
              {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </Button>
            
            {/* Notifications */}
            <NotificationCenter />

            {/* Create QR Code */}
            <Button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary text-primary-foreground font-medium"
              data-testid="button-create-qr"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create QR Code
            </Button>
          </div>
        </div>
      </header>

      <CreateQRModal 
        open={showCreateModal} 
        onOpenChange={setShowCreateModal} 
      />
    </>
  );
}
