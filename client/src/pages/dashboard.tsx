import { useQuery } from "@tanstack/react-query";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { api } from "@/lib/api";
import { 
  ShoppingBag, 
  TrendingUp, 
  Users, 
  Package, 
  DollarSign, 
  Clock,
  CheckCircle,
  AlertCircle
} from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "wouter";

export default function Dashboard() {
  const { user } = useAuth();

  const { data: orders = [], isLoading: ordersLoading } = useQuery({
    queryKey: ["/api/orders"],
    queryFn: () => api.getOrders(),
    enabled: !!user,
  });

  const { data: pharmacies = [], isLoading: pharmaciesLoading } = useQuery({
    queryKey: ["/api/pharmacies"],
    queryFn: () => api.getPharmacies(),
    enabled: !!user && user.role === 'pharmacy_admin',
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-medical-light">
        <Header onCartToggle={() => {}} />
        <div className="flex items-center justify-center py-20">
          <Card className="w-full max-w-md">
            <CardContent className="text-center pt-6">
              <TrendingUp className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Login Required</h2>
              <p className="text-gray-600 mb-6">Please log in to access your dashboard.</p>
              <Button asChild className="w-full" data-testid="login-to-dashboard">
                <Link href="/login">Login to Continue</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  // Calculate statistics
  const totalOrders = orders.length;
  const activeOrders = orders.filter(order => 
    ['pending', 'confirmed', 'preparing', 'out_for_delivery'].includes(order.status)
  ).length;
  const completedOrders = orders.filter(order => order.status === 'delivered').length;
  const totalSpent = orders.reduce((sum, order) => sum + parseFloat(order.totalAmount), 0);

  const recentOrders = orders.slice(0, 5);

  return (
    <div className="min-h-screen bg-medical-light">
      <Header onCartToggle={() => {}} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">
              Welcome back, {user.firstName}!
            </h1>
            <p className="text-gray-600 mt-2">
              Here's an overview of your {user.role === 'pharmacy_admin' ? 'pharmacy activity' : 'orders and health journey'}.
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Orders</p>
                      <p className="text-2xl font-bold text-gray-900" data-testid="total-orders-count">
                        {ordersLoading ? "..." : totalOrders}
                      </p>
                    </div>
                    <ShoppingBag className="h-8 w-8 text-medical-blue" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Active Orders</p>
                      <p className="text-2xl font-bold text-gray-900" data-testid="active-orders-count">
                        {ordersLoading ? "..." : activeOrders}
                      </p>
                    </div>
                    <Clock className="h-8 w-8 text-orange-500" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Completed</p>
                      <p className="text-2xl font-bold text-gray-900" data-testid="completed-orders-count">
                        {ordersLoading ? "..." : completedOrders}
                      </p>
                    </div>
                    <CheckCircle className="h-8 w-8 text-medical-green" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Spent</p>
                      <p className="text-2xl font-bold text-gray-900" data-testid="total-spent-amount">
                        {ordersLoading ? "..." : `$${totalSpent.toFixed(2)}`}
                      </p>
                    </div>
                    <DollarSign className="h-8 w-8 text-medical-blue" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Recent Orders */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Recent Orders</CardTitle>
                    <Button asChild variant="outline" size="sm" data-testid="view-all-orders">
                      <Link href="/orders">View All</Link>
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {ordersLoading ? (
                    <div className="space-y-4">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className="animate-pulse">
                          <div className="h-4 bg-gray-200 rounded mb-2"></div>
                          <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                        </div>
                      ))}
                    </div>
                  ) : recentOrders.length === 0 ? (
                    <div className="text-center py-8">
                      <Package className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-600">No orders yet</p>
                      <Button asChild className="mt-3" size="sm" data-testid="start-shopping-dashboard">
                        <Link href="/medicines">Start Shopping</Link>
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {recentOrders.map((order) => (
                        <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="font-semibold text-gray-900">
                              Order #{order.id.slice(-6).toUpperCase()}
                            </p>
                            <p className="text-sm text-gray-600">
                              {order.pharmacy.name} • ${order.totalAmount}
                            </p>
                            <p className="text-xs text-gray-500">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <Badge 
                            variant="outline"
                            className={`${
                              order.status === 'delivered' ? 'border-medical-green text-medical-green' :
                              order.status === 'cancelled' ? 'border-red-500 text-red-500' :
                              'border-orange-500 text-orange-500'
                            }`}
                          >
                            {order.status.replace('_', ' ')}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <Button asChild className="w-full justify-start h-12" data-testid="browse-medicines-action">
                      <Link href="/medicines">
                        <Package className="mr-3 h-4 w-4" />
                        Browse Medicines
                      </Link>
                    </Button>
                    
                    <Button asChild variant="outline" className="w-full justify-start h-12" data-testid="view-pharmacies-action">
                      <Link href="/pharmacies">
                        <Users className="mr-3 h-4 w-4" />
                        View Pharmacies
                      </Link>
                    </Button>
                    
                    <Button asChild variant="outline" className="w-full justify-start h-12" data-testid="track-orders-action">
                      <Link href="/orders">
                        <TrendingUp className="mr-3 h-4 w-4" />
                        Track Orders
                      </Link>
                    </Button>

                    {user.role === 'pharmacy_admin' && (
                      <Button variant="outline" className="w-full justify-start h-12" data-testid="pharmacy-admin-panel">
                        <AlertCircle className="mr-3 h-4 w-4" />
                        Manage Pharmacy
                        <span className="ml-auto text-xs bg-medical-blue text-white px-2 py-1 rounded">
                          Admin
                        </span>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Health Tips Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="mt-8"
          >
            <Card className="bg-gradient-to-r from-medical-blue to-medical-blue-dark text-white">
              <CardContent className="p-8">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold mb-2">Stay Healthy with MediCore</h3>
                    <p className="text-blue-100 mb-4">
                      Get timely reminders, health tips, and expert advice for your medications.
                    </p>
                    <Button variant="secondary" size="sm" data-testid="health-tips-button">
                      Learn More
                    </Button>
                  </div>
                  <div className="hidden lg:block">
                    <div className="w-24 h-24 bg-white/10 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-12 w-12 text-medical-green" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </div>

      <Footer />
    </div>
  );
}
