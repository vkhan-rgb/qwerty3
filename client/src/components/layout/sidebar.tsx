import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/contexts/language-provider";
import { cn } from "@/lib/utils";
import { 
  BarChart3, 
  QrCode, 
  ChartBar, 
  Code, 
  Users, 
  Settings,
  LogOut,
  User
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const getNavigation = (userRole: string, t: (key: string) => string) => {
  const baseNavigation = [
    { name: t("nav.dashboard"), href: "/dashboard", icon: BarChart3 },
    { name: t("nav.qr_codes"), href: "/qr-codes", icon: QrCode },
    { name: t("nav.analytics"), href: "/analytics", icon: ChartBar },
  ];
  
  if (userRole === "admin") {
    baseNavigation.push({ name: t("nav.api_docs"), href: "/api-docs", icon: Code });
  }
  
  return baseNavigation;
};

const getAdminNavigation = (t: (key: string) => string) => [
  { name: t("nav.admin"), href: "/admin", icon: Users },
];

export function Sidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const { t } = useLanguage();

  if (!user) return null;

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  return (
    <div className="w-64 bg-card border-r border-border flex flex-col h-full">
      {/* Logo */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <QrCode className="text-primary-foreground text-lg" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">QR Analytics</h1>
            <p className="text-xs text-muted-foreground">Professional</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {getNavigation(user.role, t).map((item) => {
          const isActive = location === item.href;
          return (
            <Link 
              key={item.name} 
              href={item.href}
              className={cn(
                "sidebar-item flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium",
                isActive 
                  ? "text-foreground bg-accent" 
                  : "text-muted-foreground hover:text-foreground"
              )}
              data-testid={`nav-${item.name.toLowerCase().replace(" ", "-")}`}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.name}</span>
            </Link>
          );
        })}

        {user.role === "admin" && (
          <>
            <div className="my-4 border-t border-border" />
            {getAdminNavigation(t).map((item) => {
              const isActive = location === item.href;
              return (
                <Link 
                  key={item.name} 
                  href={item.href}
                  className={cn(
                    "sidebar-item flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium",
                    isActive 
                      ? "text-foreground bg-accent" 
                      : "text-muted-foreground hover:text-foreground"
                  )}
                  data-testid={`nav-${item.name.toLowerCase().replace(" ", "-")}`}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.name}</span>
                  <span className="bg-primary text-primary-foreground text-xs px-2 py-0.5 rounded-full">
                    {t("admin.title")}
                  </span>
                </Link>
              );
            })}
          </>
        )}
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-border">
        <div className="flex items-center space-x-3">
          <Avatar className="w-10 h-10">
            <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-primary-foreground font-semibold">
              {getInitials(user.fullName)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate" data-testid="user-name">
              {user.fullName}
            </p>
            <p className="text-xs text-muted-foreground capitalize" data-testid="user-role">
              {user.role}
            </p>
          </div>
          <div className="flex space-x-1">
            <Button 
              variant="ghost" 
              size="icon"
              asChild
              className="text-muted-foreground hover:text-foreground"
              data-testid="button-profile"
            >
              <Link href="/profile">
                <User className="w-4 h-4" />
              </Link>
            </Button>
            <Button 
              variant="ghost" 
              size="icon"
              onClick={logout}
              className="text-muted-foreground hover:text-foreground"
              data-testid="button-logout"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
