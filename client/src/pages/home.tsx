import { useAuth } from "@/hooks/useAuth";
import Navbar from "@/components/layout/navbar";
import Sidebar from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShoppingBag, Package, Bell, TrendingUp } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";

export default function Home() {
  const { user } = useAuth();

  const { data: stats } = useQuery({
    queryKey: ["/api/admin/stats"],
    enabled: user?.role === 'admin',
  });

  const { data: notifications } = useQuery({
    queryKey: ["/api/notifications"],
  });

  const unreadNotifications = notifications?.filter((n: any) => !n.read).length || 0;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-primary mb-2">
              Welcome back, {user?.firstName || user?.email}!
            </h1>
            <p className="text-gray-600">
              {user?.role === 'admin' 
                ? "Manage your platform and monitor performance" 
                : "Explore and purchase premium digital services"
              }
            </p>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className="hover:shadow-md transition-shadow cursor-pointer" data-testid="card-browse-services">
              <Link href="/services">
                <CardContent className="p-6 text-center">
                  <ShoppingBag className="w-12 h-12 text-secondary mx-auto mb-4" />
                  <h3 className="font-semibold text-gray-900 mb-2">Browse Services</h3>
                  <p className="text-sm text-gray-600">Discover premium digital services</p>
                </CardContent>
              </Link>
            </Card>

            <Card className="hover:shadow-md transition-shadow cursor-pointer" data-testid="card-my-orders">
              <Link href="/orders">
                <CardContent className="p-6 text-center">
                  <Package className="w-12 h-12 text-green-600 mx-auto mb-4" />
                  <h3 className="font-semibold text-gray-900 mb-2">My Orders</h3>
                  <p className="text-sm text-gray-600">Track your purchases</p>
                </CardContent>
              </Link>
            </Card>

            <Card className="hover:shadow-md transition-shadow cursor-pointer" data-testid="card-notifications">
              <Link href="/notifications">
                <CardContent className="p-6 text-center">
                  <div className="relative">
                    <Bell className="w-12 h-12 text-orange-600 mx-auto mb-4" />
                    {unreadNotifications > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                        {unreadNotifications}
                      </span>
                    )}
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Notifications</h3>
                  <p className="text-sm text-gray-600">
                    {unreadNotifications > 0 ? `${unreadNotifications} new` : 'All caught up!'}
                  </p>
                </CardContent>
              </Link>
            </Card>

            {user?.role === 'admin' && (
              <Card className="hover:shadow-md transition-shadow cursor-pointer" data-testid="card-admin-panel">
                <Link href="/admin">
                  <CardContent className="p-6 text-center">
                    <TrendingUp className="w-12 h-12 text-purple-600 mx-auto mb-4" />
                    <h3 className="font-semibold text-gray-900 mb-2">Admin Panel</h3>
                    <p className="text-sm text-gray-600">Manage platform</p>
                  </CardContent>
                </Link>
              </Card>
            )}
          </div>

          {/* Balance Card */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <span className="text-green-600 font-bold">$</span>
                </div>
                Account Balance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-bold text-green-600" data-testid="text-balance">
                    ${user?.balance || '0.00'}
                  </p>
                  <p className="text-gray-600">Available balance</p>
                </div>
                <Link href="/profile">
                  <Button variant="outline" data-testid="button-add-funds">
                    Add Funds
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Admin Stats */}
          {user?.role === 'admin' && stats && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Orders</p>
                      <p className="text-2xl font-bold text-gray-900" data-testid="text-total-orders">
                        {stats.totalOrders}
                      </p>
                    </div>
                    <Package className="w-8 h-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                      <p className="text-2xl font-bold text-gray-900" data-testid="text-total-revenue">
                        ${stats.totalRevenue}
                      </p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Active Users</p>
                      <p className="text-2xl font-bold text-gray-900" data-testid="text-active-users">
                        {stats.activeUsers}
                      </p>
                    </div>
                    <Bell className="w-8 h-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Success Rate</p>
                      <p className="text-2xl font-bold text-gray-900" data-testid="text-success-rate">
                        {stats.successRate}%
                      </p>
                    </div>
                    <ShoppingBag className="w-8 h-8 text-orange-600" />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
