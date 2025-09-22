import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Home,
  Users,
  Calendar,
  Settings,
  User,
  ChevronLeft,
  ChevronRight,
  Shield,
  Database,
  HelpCircle,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { useApp } from '@/contexts/AppContext';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const { profile } = useAuth();
  const { state, toggleSidebar } = useApp();
  const location = useLocation();
  const isMobile = useIsMobile();
  const isAdmin = profile?.role === 'ADMIN';

  const menuItems = [
    { title: 'Dashboard', url: '/dashboard', icon: Home, adminOnly: false },
    { title: 'Mitra', url: '/dashboard/mitra', icon: Database, adminOnly: false },
    { title: 'Events', url: '/dashboard/events', icon: Calendar, adminOnly: false },
    { title: 'Users', url: '/dashboard/users', icon: Users, adminOnly: true },
    { title: 'Profile', url: '/dashboard/profile', icon: User, adminOnly: false },
    { title: 'Settings', url: '/dashboard/settings', icon: Settings, adminOnly: false },
    { title: 'Help Admin', url: '/dashboard/help-admin', icon: Shield, adminOnly: true },
  ];

  const filteredItems = menuItems.filter(item => !item.adminOnly || isAdmin);

  const isActive = (path: string) => location.pathname === path;

  const handleNavClick = () => {
    // Auto-close sidebar on mobile after navigation
    if (isMobile && !state.sidebarCollapsed) {
      toggleSidebar();
    }
  };

  return (
    <div
      className={cn(
        'relative flex flex-col border-r bg-card transition-all duration-300',
        isMobile ? 'w-64' : (state.sidebarCollapsed ? 'w-16' : 'w-64'),
        className
      )}
    >
      {/* Header */}
      <div className="flex h-16 items-center justify-between border-b px-4">
        {(!state.sidebarCollapsed || isMobile) && (
          <div className="flex items-center space-x-2">
            <Shield className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg">Mitra System</span>
          </div>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleSidebar}
          className="ml-auto"
        >
          {isMobile ? (
            <X className="h-4 w-4" />
          ) : state.sidebarCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-4">
        {filteredItems.map((item) => (
          <NavLink
            key={item.title}
            to={item.url}
            onClick={handleNavClick}
            className={cn(
              'flex items-center space-x-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors',
              isActive(item.url)
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            <item.icon className="h-5 w-5 flex-shrink-0" />
            {(!state.sidebarCollapsed || isMobile) && <span>{item.title}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      {(!state.sidebarCollapsed || isMobile) && profile && (
        <div className="border-t p-4">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center">
              <span className="text-sm font-medium text-primary-foreground">
                {profile.full_name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{profile.full_name}</p>
              <p className="text-xs text-muted-foreground capitalize">{profile.role.toLowerCase()}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}