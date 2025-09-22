import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { AppProvider } from "@/contexts/AppContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { Layout } from "@/components/layout/Layout";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import { Login } from "./pages/auth/Login";
import { Register } from "./pages/auth/Register";
import { Dashboard } from "./pages/Dashboard";
import { MitraList } from "./pages/mitra/MitraList";
import { EventList } from "./pages/events/EventList";
import { UserList } from "./pages/users/UserList";
import { Profile } from "./pages/Profile";

import { Settings } from "./pages/Settings";
import { HelpAdmin } from "./pages/admin/HelpAdmin";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <AppProvider>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth/login" element={<Login />} />
              <Route path="/auth/register" element={<Register />} />
              
              {/* Protected Routes */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }>
                <Route index element={<Dashboard />} />
                <Route path="mitra" element={<MitraList />} />
                <Route path="events" element={<EventList />} />
                <Route path="users" element={<UserList />} />
                <Route path="profile" element={<Profile />} />
                <Route path="settings" element={<Settings />} />
                    
                    <Route path="help-admin" element={
                      <ProtectedRoute requiredRole="ADMIN">
                        <HelpAdmin />
                      </ProtectedRoute>
                    } />
              </Route>

              {/* Redirects */}
              <Route path="/app" element={<Navigate to="/dashboard" replace />} />
              
              {/* Catch-all route */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AppProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
