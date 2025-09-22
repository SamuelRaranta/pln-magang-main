import { Link } from 'react-router-dom';
import { Shield, Users, Calendar, Database, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ThemeToggle } from '@/components/ui/theme-toggle';

const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-blue/5">
      {/* Theme Toggle */}
      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>
      
      {/* Hero Section */}
      <div className="container mx-auto px-4 pt-16 pb-8">
        <div className="text-center space-y-6">
          <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-full bg-primary">
            <Shield className="h-10 w-10 text-primary-foreground" />
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            Mitra Management
            <span className="block text-primary">System</span>
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Comprehensive partnership management platform for SULUTTENGGO region. 
            Streamline operations, track performance, and manage events efficiently.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/auth/login?role=ADMIN">
              <Button size="lg" className="w-full sm:w-auto">
                <Shield className="mr-2 h-5 w-5" />
                Admin Login
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            
            <Link to="/auth/login?role=USER">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                <Users className="mr-2 h-5 w-5" />
                User Login
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Platform Features</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Built specifically for SULUTTENGGO operations with comprehensive tools for partnership management
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <Database className="h-8 w-8 text-primary mb-2" />
              <CardTitle>Mitra Management</CardTitle>
              <CardDescription>
                Complete partner database with document tracking and financial oversight
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Calendar className="h-8 w-8 text-blue mb-2" />
              <CardTitle>Event Management</CardTitle>
              <CardDescription>
                Schedule and track events with full lifecycle support
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Users className="h-8 w-8 text-yellow mb-2" />
              <CardTitle>User Roles</CardTitle>
              <CardDescription>
                Role-based access control for admins and users
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-primary text-primary-foreground py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-xl mb-8 opacity-90">
            Choose your access level and begin managing your partnerships today
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/auth/register">
              <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                Create Account
              </Button>
            </Link>
            
            <Link to="/auth/login">
              <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;