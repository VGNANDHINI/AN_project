import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { User } from "@/entities/User";
import { Alert } from "@/entities/Alert";
import { 
  LayoutDashboard, 
  MapPin, 
  Users, 
  Stethoscope, 
  Shield, 
  BookOpen, 
  FileText, 
  MessageCircle,
  Bell,
  Globe,
  User as UserIcon,
  Settings,
  LogOut,
  Menu,
  ChevronDown
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const languages = {
  en: "English",
  ta: "தமிழ்",
  hi: "हिन्दी", 
  te: "తెలుగు",
  kn: "ಕನ್ನಡ",
  or: "ଓଡ଼ିଆ"
};

const translations = {
  en: {
    dashboard: "Dashboard",
    farmAtlas: "Farm Atlas",
    farmProfiles: "Farm Profiles", 
    healthLogs: "Health Logs",
    vaccinations: "Vaccinations",
    riskAssessment: "Risk Assessment",
    training: "Training",
    reports: "Reports",
    communication: "Communication",
    diseaseReports: "Disease Reports",
    taskManagement: "Task Management",
    compliance: "Compliance",
    analytics: "Analytics",
    welcome: "Welcome",
    signOut: "Sign Out",
    profile: "Profile",
    settings: "Settings",
    notifications: "Notifications"
  },
  ta: {
    dashboard: "கட்டுப்பாட்டு பலகை",
    farmAtlas: "பண்ணை வரைபடம்",
    farmProfiles: "பண்ணை விவரங்கள்",
    healthLogs: "சுகாதார பதிவுகள்",
    vaccinations: "தடுப்பூசிகள்",
    riskAssessment: "இடர் மதிப்பீடு",
    training: "பயிற்சி",
    reports: "அறிக்கைகள்",
    communication: "தொடர்பு",
    diseaseReports: "நோய் அறிக்கைகள்",
    taskManagement: "பணி மேலாண்மை",
    compliance: "இணக்கம்",
    analytics: "பகுப்பாய்வு",
    welcome: "வரவேற்கிறோம்",
    signOut: "வெளியேறு",
    profile: "சுயவிவரம்",
    settings: "அமைப்புகள்",
    notifications: "அறிவிப்புகள்"
  }
};

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [currentLang, setCurrentLang] = useState("en");
  const [isLoading, setIsLoading] = useState(true);

  const t = (key) => translations[currentLang]?.[key] || translations.en[key] || key;

  useEffect(() => {
    loadUserData();
    loadAlerts();
  }, []);

  const loadUserData = async () => {
    try {
      const userData = await User.me();
      setUser(userData);
      setCurrentLang(userData.preferred_language || "en");
    } catch (error) {
      console.error("Failed to load user data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadAlerts = async () => {
    try {
      const alertData = await Alert.filter({ recipient_id: user?.id, read: false });
      setAlerts(alertData.slice(0, 5));
      setUnreadCount(alertData.length);
    } catch (error) {
      console.error("Failed to load alerts:", error);
    }
  };

  const handleLanguageChange = async (langCode) => {
    setCurrentLang(langCode);
    if (user) {
      await User.updateMyUserData({ preferred_language: langCode });
    }
  };

  const handleSignOut = async () => {
    try {
      await User.logout();
      navigate("/");
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  const getNavigationItems = () => {
    const baseItems = [
      {
        title: t("dashboard"),
        url: createPageUrl("Dashboard"),
        icon: LayoutDashboard,
      },
      {
        title: t("farmAtlas"),
        url: createPageUrl("FarmAtlas"),
        icon: MapPin,
      },
      {
        title: t("farmProfiles"),
        url: createPageUrl("FarmProfiles"),
        icon: Users,
      },
      {
        title: t("healthLogs"),
        url: createPageUrl("HealthLogs"),
        icon: Stethoscope,
      },
      {
        title: t("riskAssessment"),
        url: createPageUrl("RiskAssessment"),
        icon: Shield,
      },
      {
        title: t("training"),
        url: createPageUrl("Training"),
        icon: BookOpen,
      },
      {
        title: t("reports"),
        url: createPageUrl("Reports"),
        icon: FileText,
      },
      {
        title: t("communication"),
        url: createPageUrl("Communication"),
        icon: MessageCircle,
      },
    ];

    if (user?.role === "veterinarian" || user?.role === "extension_worker") {
      baseItems.splice(3, 0, {
        title: t("diseaseReports"),
        url: createPageUrl("DiseaseReports"),
        icon: Stethoscope,
      });
      baseItems.splice(4, 0, {
        title: t("taskManagement"),
        url: createPageUrl("TaskManagement"),
        icon: Settings,
      });
    }

    return baseItems;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-gradient-to-br from-emerald-50 to-blue-50">
        <Sidebar className="border-r border-emerald-200/50 bg-white/80 backdrop-blur-sm">
          <SidebarHeader className="border-b border-emerald-200/50 p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-xl bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent">
                  BioShield
                </h2>
                <p className="text-xs text-gray-500 font-medium">Farm Management Portal</p>
              </div>
            </div>
          </SidebarHeader>
          
          <SidebarContent className="p-3">
            <SidebarGroup>
              <SidebarGroupLabel className="text-xs font-semibold text-emerald-600 uppercase tracking-wider px-3 py-2">
                Navigation
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu className="space-y-1">
                  {getNavigationItems().map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton 
                        asChild 
                        className={`hover:bg-emerald-50 hover:text-emerald-700 transition-all duration-200 rounded-lg ${
                          location.pathname === item.url ? 'bg-emerald-100 text-emerald-700 shadow-sm' : ''
                        }`}
                      >
                        <Link to={item.url} className="flex items-center gap-3 px-3 py-2.5">
                          <item.icon className="w-5 h-5" />
                          <span className="font-medium">{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className="border-t border-emerald-200/50 p-4">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10 ring-2 ring-emerald-200">
                <AvatarImage src={user?.avatar_url} />
                <AvatarFallback className="bg-gradient-to-br from-emerald-400 to-blue-500 text-white font-semibold">
                  {user?.full_name?.charAt(0) || 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 text-sm truncate">{user?.full_name}</p>
                <p className="text-xs text-emerald-600 capitalize truncate">
                  {user?.role?.replace('_', ' ')}
                </p>
              </div>
            </div>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col">
          <header className="bg-white/80 backdrop-blur-sm border-b border-emerald-200/50 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <SidebarTrigger className="hover:bg-emerald-100 p-2 rounded-lg transition-colors duration-200 md:hidden" />
                <div className="hidden md:block">
                  <h1 className="text-2xl font-bold text-gray-900">
                    {t("welcome")}, {user?.full_name?.split(' ')[0]}
                  </h1>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="gap-2">
                      <Globe className="w-4 h-4" />
                      <span className="hidden sm:inline">{languages[currentLang]}</span>
                      <ChevronDown className="w-3 h-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {Object.entries(languages).map(([code, name]) => (
                      <DropdownMenuItem
                        key={code}
                        onClick={() => handleLanguageChange(code)}
                        className={currentLang === code ? "bg-emerald-50" : ""}
                      >
                        {name}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="relative">
                      <Bell className="w-5 h-5" />
                      {unreadCount > 0 && (
                        <Badge className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-xs flex items-center justify-center p-0">
                          {unreadCount > 9 ? '9+' : unreadCount}
                        </Badge>
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-80">
                    <div className="p-3 border-b">
                      <h3 className="font-semibold">{t("notifications")}</h3>
                    </div>
                    {alerts.length > 0 ? (
                      alerts.map((alert) => (
                        <DropdownMenuItem key={alert.id} className="p-3">
                          <div className="flex flex-col space-y-1">
                            <p className="font-medium text-sm">{alert.title}</p>
                            <p className="text-xs text-gray-500">{alert.message}</p>
                          </div>
                        </DropdownMenuItem>
                      ))
                    ) : (
                      <DropdownMenuItem className="p-3">
                        <p className="text-sm text-gray-500">No new notifications</p>
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={user?.avatar_url} />
                        <AvatarFallback className="bg-gradient-to-br from-emerald-400 to-blue-500 text-white text-xs">
                          {user?.full_name?.charAt(0) || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <ChevronDown className="w-3 h-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <UserIcon className="w-4 h-4 mr-2" />
                      {t("profile")}
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Settings className="w-4 h-4 mr-2" />
                      {t("settings")}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleSignOut} className="text-red-600">
                      <LogOut className="w-4 h-4 mr-2" />
                      {t("signOut")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </header>

          <div className="flex-1 overflow-auto">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}