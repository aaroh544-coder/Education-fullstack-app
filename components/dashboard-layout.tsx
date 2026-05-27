"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { cn } from "@/lib/utils";
import {
  BookOpen,
  LayoutDashboard,
  GraduationCap,
  FileText,
  BarChart3,
  Settings,
  LogOut,
  Users,
  Shield,
  ClipboardList,
  FolderOpen,
  ChevronLeft,
  Menu,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

const studentNav: NavItem[] = [
  { href: "/dashboard/student", label: "Dashboard", icon: <LayoutDashboard className="h-5 w-5" /> },
  { href: "/dashboard/student/courses", label: "My Courses", icon: <FolderOpen className="h-5 w-5" /> },
  { href: "/dashboard/student/quizzes", label: "Quizzes", icon: <ClipboardList className="h-5 w-5" /> },
  { href: "/dashboard/student/progress", label: "Progress", icon: <BarChart3 className="h-5 w-5" /> },
];

const teacherNav: NavItem[] = [
  { href: "/dashboard/teacher", label: "Dashboard", icon: <LayoutDashboard className="h-5 w-5" /> },
  { href: "/dashboard/teacher/courses", label: "Courses", icon: <FolderOpen className="h-5 w-5" /> },
  { href: "/dashboard/teacher/quizzes", label: "Quizzes", icon: <ClipboardList className="h-5 w-5" /> },
  { href: "/dashboard/teacher/assignments", label: "Assignments", icon: <FileText className="h-5 w-5" /> },
  { href: "/dashboard/teacher/students", label: "Students", icon: <GraduationCap className="h-5 w-5" /> },
];

const adminNav: NavItem[] = [
  { href: "/dashboard/admin", label: "Dashboard", icon: <LayoutDashboard className="h-5 w-5" /> },
  { href: "/dashboard/admin/users", label: "Users", icon: <Users className="h-5 w-5" /> },
  { href: "/dashboard/admin/courses", label: "Courses", icon: <FolderOpen className="h-5 w-5" /> },
  { href: "/dashboard/admin/settings", label: "Settings", icon: <Settings className="h-5 w-5" /> },
];

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const getNavItems = (): NavItem[] => {
    switch (profile?.role) {
      case "student":
        return studentNav;
      case "teacher":
        return teacherNav;
      case "admin":
        return adminNav;
      default:
        return [];
    }
  };

  const getRoleIcon = () => {
    switch (profile?.role) {
      case "student":
        return <GraduationCap className="h-4 w-4" />;
      case "teacher":
        return <Users className="h-4 w-4" />;
      case "admin":
        return <Shield className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const navItems = getNavItems();

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-card border-b border-border z-50 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <BookOpen className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-lg font-bold">EduLearn</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          <Menu className="h-5 w-5" />
        </Button>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 h-full bg-sidebar text-sidebar-foreground z-50 transition-all duration-300",
          sidebarOpen ? "w-64" : "w-20",
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center gap-3 p-4 border-b border-sidebar-border">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sidebar-primary flex-shrink-0">
              <BookOpen className="h-5 w-5 text-sidebar-primary-foreground" />
            </div>
            {sidebarOpen && (
              <span className="text-xl font-bold text-sidebar-foreground">EduLearn</span>
            )}
          </div>

          {/* User Info */}
          <div className={cn(
            "p-4 border-b border-sidebar-border",
            !sidebarOpen && "flex justify-center"
          )}>
            {sidebarOpen ? (
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sidebar-accent text-sidebar-accent-foreground">
                  {profile?.displayName?.charAt(0).toUpperCase() || "U"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{profile?.displayName}</p>
                  <div className="flex items-center gap-1 text-xs text-sidebar-foreground/70">
                    {getRoleIcon()}
                    <span className="capitalize">{profile?.role}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sidebar-accent text-sidebar-accent-foreground">
                {profile?.displayName?.charAt(0).toUpperCase() || "U"}
              </div>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors",
                  pathname === item.href
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                  !sidebarOpen && "justify-center"
                )}
              >
                {item.icon}
                {sidebarOpen && <span className="font-medium">{item.label}</span>}
              </Link>
            ))}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-sidebar-border space-y-1">
            <button
              onClick={handleLogout}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors w-full text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                !sidebarOpen && "justify-center"
              )}
            >
              <LogOut className="h-5 w-5" />
              {sidebarOpen && <span className="font-medium">Sign out</span>}
            </button>
          </div>

          {/* Collapse Toggle (Desktop only) */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="hidden lg:flex absolute -right-3 top-20 h-6 w-6 items-center justify-center rounded-full bg-sidebar-accent border border-sidebar-border text-sidebar-foreground hover:bg-sidebar-primary hover:text-sidebar-primary-foreground transition-colors"
          >
            <ChevronLeft className={cn("h-4 w-4 transition-transform", !sidebarOpen && "rotate-180")} />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main
        className={cn(
          "min-h-screen transition-all duration-300 pt-16 lg:pt-0",
          sidebarOpen ? "lg:pl-64" : "lg:pl-20"
        )}
      >
        <div className="p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
