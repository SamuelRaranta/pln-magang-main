import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { useApp } from '@/contexts/AppContext';

export function Layout() {
  const { state } = useApp();

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar hidden on mobile, shown on md+ */}
      <div className="hidden md:block">
        <Sidebar />
      </div>
      
      {/* Mobile overlay sidebar */}
      {!state.sidebarCollapsed && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="fixed inset-0 bg-background/80 backdrop-blur-sm" />
          <div className="fixed left-0 top-0 h-full w-64 bg-background border-r">
            <Sidebar />
          </div>
        </div>
      )}
      
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-3 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}