import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/language-provider";

interface DocsNavigationItem {
  id: string;
  title: string;
  icon?: string;
}

interface DocsNavigationProps {
  items: DocsNavigationItem[];
  className?: string;
}

export function DocsNavigation({ items, className }: DocsNavigationProps) {
  const [activeSection, setActiveSection] = useState<string>("");
  const { t } = useLanguage();

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 100;
      
      // Find the current section based on scroll position
      for (const item of items) {
        const element = document.getElementById(item.id);
        if (element) {
          const elementTop = element.offsetTop;
          const elementBottom = elementTop + element.offsetHeight;
          
          if (scrollPosition >= elementTop && scrollPosition < elementBottom) {
            setActiveSection(item.id);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll(); // Set initial active section
    
    return () => window.removeEventListener("scroll", handleScroll);
  }, [items]);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      const yOffset = -80; // Offset for header
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <div className={cn("fixed right-4 top-20 z-40", className)}>
      <div className="bg-card/95 backdrop-blur-sm border border-border rounded-lg shadow-lg p-3 w-64">
        <h3 className="text-xs font-semibold text-foreground mb-2 uppercase tracking-wide">
          {t("docs.navigation.title")}
        </h3>
        <nav className="space-y-0.5">
          {items.map((item) => (
            <button
              key={item.id}
              onClick={() => scrollToSection(item.id)}
              className={cn(
                "w-full text-left px-2 py-1.5 rounded text-xs transition-all duration-200",
                "hover:bg-accent hover:text-accent-foreground",
                activeSection === item.id
                  ? "bg-primary/10 text-primary border-l-2 border-primary pl-3"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <div className="flex items-center space-x-1.5">
                {item.icon && <span className="text-xs opacity-70">{item.icon}</span>}
                <span className="truncate text-xs leading-relaxed">{item.title}</span>
              </div>
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}