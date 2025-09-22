import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Users, 
  Calendar, 
  AlertTriangle, 
  DollarSign,
  Plus,
  TrendingUp,
  Database,
  Bell
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Mitra, Event, Notification } from '@/types';
import { useNavigate } from 'react-router-dom';

interface DashboardStats {
  totalMitra: number;
  totalEvents: number;
  problematicMitra: number;
  totalOutstanding: number;
  activeEvents: number;
  recentNotifications: Notification[];
}

export function Dashboard() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    totalMitra: 0,
    totalEvents: 0,
    problematicMitra: 0,
    totalOutstanding: 0,
    activeEvents: 0,
    recentNotifications: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [mitraResult, eventsResult, notificationsResult] = await Promise.all([
        supabase.from('mitra').select('saldo_piutang, status_mb'),
        supabase.from('events').select('status'),
        supabase.from('notifications').select('*').order('created_at', { ascending: false }).limit(5),
      ]);

      const mitraData = mitraResult.data || [];
      const eventsData = eventsResult.data || [];
      const notificationsData = notificationsResult.data || [];

      const problematicCount = mitraData.filter(m => m.status_mb === 'BERMASALAH').length;
      const totalOutstanding = mitraData.reduce((sum, m) => sum + (m.saldo_piutang || 0), 0);
      const activeEventsCount = eventsData.filter(e => e.status === 'ACTIVE').length;

      setStats({
        totalMitra: mitraData.length,
        totalEvents: eventsData.length,
        problematicMitra: problematicCount,
        totalOutstanding,
        activeEvents: activeEventsCount,
        recentNotifications: notificationsData,
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const isAdmin = profile?.role === 'ADMIN';

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back, {profile?.full_name}
          </h1>
          <p className="text-muted-foreground">
            {isAdmin ? 'Admin Dashboard' : 'User Dashboard'} - Mitra Management System
          </p>
        </div>
        {isAdmin && (
          <div className="flex space-x-2">
            <Button onClick={() => navigate('/dashboard/mitra')}>
              <Plus className="mr-2 h-4 w-4" />
              Add Mitra
            </Button>
            <Button variant="outline" onClick={() => navigate('/dashboard/events')}>
              <Calendar className="mr-2 h-4 w-4" />
              Create Event
            </Button>
          </div>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Mitra</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalMitra}</div>
            <p className="text-xs text-muted-foreground">
              Active partnerships
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {isAdmin ? 'Total Events' : 'Active Events'}
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isAdmin ? stats.totalEvents : stats.activeEvents}
            </div>
            <p className="text-xs text-muted-foreground">
              {isAdmin ? 'All events' : 'Currently active'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Problematic Mitra</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {stats.problematicMitra}
            </div>
            <p className="text-xs text-muted-foreground">
              Requiring attention
            </p>
          </CardContent>
        </Card>

        {isAdmin && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Outstanding Balance</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(stats.totalOutstanding)}
              </div>
              <p className="text-xs text-muted-foreground">
                Total receivables
              </p>
            </CardContent>
          </Card>
        )}

        {!isAdmin && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Notifications</CardTitle>
              <Bell className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.recentNotifications.filter(n => !n.is_read).length}
              </div>
              <p className="text-xs text-muted-foreground">
                Unread messages
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Recent Activity */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>
              Latest updates and system activity
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.recentNotifications.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">
                  No recent activity
                </p>
              ) : (
                stats.recentNotifications.map((notification) => (
                  <div
                    key={notification.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-medium">
                        {notification.message}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(notification.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge
                      variant={
                        notification.type === 'ERROR' ? 'destructive' :
                        notification.type === 'WARNING' ? 'default' :
                        notification.type === 'SUCCESS' ? 'default' : 'secondary'
                      }
                    >
                      {notification.type}
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Common tasks and shortcuts
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {isAdmin ? (
              <>
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => navigate('/dashboard/mitra')}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add New Mitra
                </Button>
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => navigate('/dashboard/events')}
                >
                  <Calendar className="mr-2 h-4 w-4" />
                  Schedule Event
                </Button>
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => navigate('/dashboard/users')}
                >
                  <Users className="mr-2 h-4 w-4" />
                  Manage Users
                </Button>
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => navigate('/dashboard/mitra')}
                >
                  <TrendingUp className="mr-2 h-4 w-4" />
                  View Reports
                </Button>
              </>
            ) : (
              <>
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => navigate('/dashboard/mitra')}
                >
                  <Database className="mr-2 h-4 w-4" />
                  Browse Mitra
                </Button>
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => navigate('/dashboard/events')}
                >
                  <Calendar className="mr-2 h-4 w-4" />
                  View Events
                </Button>
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => navigate('/dashboard/profile')}
                >
                  <Bell className="mr-2 h-4 w-4" />
                  Notifications
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}