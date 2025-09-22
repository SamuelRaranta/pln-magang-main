
import { Bell, Moon, Sun, LogOut, User, Settings, Menu } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useApp } from '@/contexts/AppContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

export function Topbar() {
  const { profile, signOut } = useAuth();
  const { state, toggleDarkMode, markNotificationRead, toggleSidebar } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const unreadNotifications = state.notifications.filter(n => !n.is_read).length;

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const markAllNotificationsRead = async () => {
    if (!profile?.id) return;
    
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', profile.id)
      .eq('is_read', false);

    // Update local state to mark all as read
    state.notifications.forEach(notification => {
      if (!notification.is_read) {
        markNotificationRead(notification.id);
      }
    });
  };

  // Function to get page title based on current route
  const getPageTitle = () => {
    const path = location.pathname;
    const isAdmin = profile?.role === 'ADMIN';
    
    switch (path) {
      case '/dashboard':
        return isAdmin ? 'Admin Dashboard' : 'Dashboard';
      case '/dashboard/mitra':
        return isAdmin ? 'Admin - Mitra Management' : 'Mitra Management';
      case '/dashboard/events':
        return isAdmin ? 'Admin - Event Management' : 'Event Management';
      case '/dashboard/users':
        return 'User Management';
      case '/dashboard/profile':
        return 'Profile';
      case '/dashboard/settings':
        return 'Settings';
      case '/dashboard/help':
        return 'Help';
      default:
        return isAdmin ? 'Admin Dashboard' : 'Dashboard';
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center justify-between px-3 md:px-6">
        <div className="flex items-center space-x-2 md:space-x-4">
          {/* Mobile menu button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleSidebar}
            className="md:hidden"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <h1 className="text-lg md:text-xl font-semibold truncate">
            {getPageTitle()}
          </h1>
        </div>

        <div className="flex items-center space-x-2 md:space-x-4">
          {/* Dark Mode Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleDarkMode}
            className="h-8 w-8 md:h-9 md:w-9"
          >
            {state.darkMode ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>

          {/* Notifications */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 md:h-9 md:w-9 relative">
                <Bell className="h-4 w-4" />
                {unreadNotifications > 0 && (
                  <Badge
                    variant="destructive"
                    className="absolute -top-1 -right-1 h-4 w-4 md:h-5 md:w-5 text-xs p-0 flex items-center justify-center"
                  >
                    {unreadNotifications > 9 ? '9+' : unreadNotifications}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72 md:w-80 z-50">
              <div className="flex items-center justify-between p-3 md:p-4">
                <DropdownMenuLabel className="p-0 text-sm md:text-base">Notifications</DropdownMenuLabel>
                {unreadNotifications > 0 && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-auto p-1 text-xs"
                    onClick={markAllNotificationsRead}
                  >
                    Mark all as read
                  </Button>
                )}
              </div>
              <DropdownMenuSeparator />
              {state.notifications.length === 0 ? (
                <div className="p-4 text-sm text-muted-foreground text-center">
                  No notifications
                </div>
              ) : (
                <div className="max-h-64 md:max-h-80 overflow-y-auto">
                  {state.notifications.slice(0, 5).map((notification) => (
                    <DropdownMenuItem
                      key={notification.id}
                      className="flex flex-col items-start p-3 md:p-4 cursor-pointer"
                      onClick={() => {
                        if (!notification.is_read) {
                          markNotificationRead(notification.id);
                        }
                      }}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className={cn(
                          "text-xs md:text-sm break-words flex-1 mr-2",
                          !notification.is_read && "font-semibold"
                        )}>
                          {notification.message}
                        </span>
                        {!notification.is_read && (
                          <div className="h-2 w-2 bg-primary rounded-full flex-shrink-0" />
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {new Date(notification.created_at).toLocaleDateString()}
                      </span>
                    </DropdownMenuItem>
                  ))}
                </div>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 md:h-9 px-2 md:px-3">
                <div className="flex items-center space-x-1 md:space-x-2">
                  <div className="h-6 w-6 md:h-7 md:w-7 rounded-full bg-primary flex items-center justify-center">
                    <span className="text-xs font-medium text-primary-foreground">
                      {profile?.full_name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <span className="hidden md:block text-sm font-medium max-w-32 truncate">
                    {profile?.full_name}
                  </span>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 md:w-56 z-50">
              <DropdownMenuLabel className="text-sm">My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate('/dashboard/profile')} className="text-sm">
                <User className="mr-2 h-4 w-4" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate('/dashboard/settings')} className="text-sm">
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut} className="text-sm">
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
