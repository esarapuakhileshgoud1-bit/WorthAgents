import { Link, useLocation } from "wouter";
import { 
  Heart, 
  BarChart3, 
  Bot, 
  PlusCircle, 
  Calendar, 
  MessageCircle, 
  Search, 
  File, 
  BarChart2,
  Settings
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/", icon: BarChart3 },
  { name: "AI Agents", href: "/ai-agents", icon: Bot },
  { name: "Create Content", href: "/create-content", icon: PlusCircle },
  { name: "Content Calendar", href: "/content-calendar", icon: Calendar },
  { name: "DM Management", href: "/dm-management", icon: MessageCircle, badge: 3 },
  { name: "Research Hub", href: "/research-hub", icon: Search },
  { name: "Templates", href: "/templates", icon: File },
  { name: "Analytics", href: "/analytics", icon: BarChart2 },
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="w-64 bg-card border-r border-border flex flex-col" data-testid="sidebar">
      {/* Logo and Brand */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <Heart className="text-primary-foreground" size={20} />
          </div>
          <div>
            <h1 className="font-bold text-foreground text-lg" data-testid="brand-title">True Worth Within</h1>
            <p className="text-muted-foreground text-sm" data-testid="brand-subtitle">AI Content Manager</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2 sidebar-scroll overflow-y-auto" data-testid="navigation">
        {navigation.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.href;
          
          return (
            <Link key={item.name} href={item.href}>
              <a 
                className={cn(
                  "flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors",
                  isActive 
                    ? "bg-primary text-primary-foreground" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
                data-testid={`nav-link-${item.name.toLowerCase().replace(' ', '-')}`}
              >
                <Icon size={20} />
                <span className={cn(isActive ? "font-medium" : "")}>{item.name}</span>
                {item.badge && (
                  <span className="ml-auto bg-accent text-accent-foreground text-xs px-2 py-1 rounded-full" data-testid="nav-badge">
                    {item.badge}
                  </span>
                )}
              </a>
            </Link>
          );
        })}
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-border">
        <div className="flex items-center space-x-3">
          <img 
            src="https://pixabay.com/get/g1832e7332bed3a5caa014e318399f379cf0d7b39a11bba7d32880ac37f01a9a1ebdc2f278f6f69f70c0647074833b51249d8f37fa830d6cb996e2eaf944599ef_1280.jpg" 
            alt="User avatar" 
            className="w-10 h-10 rounded-full object-cover"
            data-testid="user-avatar"
          />
          <div className="flex-1">
            <p className="font-medium text-foreground" data-testid="user-name">Sarah Johnson</p>
            <p className="text-sm text-muted-foreground" data-testid="user-role">Creator</p>
          </div>
          <button 
            className="text-muted-foreground hover:text-foreground" 
            data-testid="settings-button"
          >
            <Settings size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
