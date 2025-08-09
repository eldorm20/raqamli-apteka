import { useQuery } from "@tanstack/react-query";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import OrderTracking from "@/components/OrderTracking";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { api } from "@/lib/api";
import { ShoppingBag, Clock, CheckCircle, XCircle, Package, Truck } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "wouter";

const statusConfig = {
  pending: { icon: Clock, color: "bg-yellow-500", label: "Pending" },
  confirmed: { icon: CheckCircle, color: "bg-blue-500", label: "Confirmed" },
  preparing: { icon: Package, color: "bg-orange-500", label: "Preparing" },
  out_for_delivery: { icon: Truck, color: "bg-purple-500", label: "Out for Delivery" },
  delivered: { icon: CheckCircle, color: "bg-medical-green", label: "Delivered" },
  cancelled: { icon: XCircle, color: "bg-red-500", label: "Cancelled" },
};

export default function Orders() {
  const { user } = useAuth();

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["/api/orders"],
    queryFn: () => api.getOrders(),
    enabled: !!user,
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-medical-light">
        <Header onCartToggle={() => {}} />
        <div className="flex items-center justify-center py-20">
          <Card className="w-full max-w-md">
            <CardContent className="text-center pt-6">
              <ShoppingBag className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Login Required</h2>
              <p className="text-gray-600 mb-6">Please log in to view your orders.</p>
              <Button asChild className="w-full" data-testid="login-to-view-orders">
                <Link href="/login">Login to Continue</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-medical-light">
      <Header onCartToggle={() => {}} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-8">My Orders</h1>

          {isLoading ? (
            <div className="space-y-6">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-6 bg-gray-200 rounded mb-4 w-1/3"></div>
                    <div className="h-4 bg-gray-200 rounded mb-2 w-full"></div>
                    <div className="h-4 bg-gray-200 rounded mb-4 w-2/3"></div>
                    <div className="h-10 bg-gray-200 rounded w-1/4"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : orders.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-16"
            >
              <ShoppingBag className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No orders yet</h3>
              <p className="text-gray-600 mb-6">
                You haven't placed any orders yet. Start shopping to see your orders here!
              </p>
              <Button asChild data-testid="start-shopping">
                <Link href="/medicines">Start Shopping</Link>
              </Button>
            </motion.div>
          ) : (
            <div className="space-y-8">
              {/* Active Orders */}
              {orders.filter(order => order.status !== 'delivered' && order.status !== 'cancelled').length > 0 && (
                <div>
                  <h2 className="text-xl font-semibold mb-6">Active Orders</h2>
                  <div className="space-y-6">
                    {orders
                      .filter(order => order.status !== 'delivered' && order.status !== 'cancelled')
                      .map((order, index) => (
                        <motion.div
                          key={order.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.6, delay: index * 0.1 }}
                        >
                          <OrderTracking order={order} />
                        </motion.div>
                      ))}
                  </div>
                </div>
              )}

              {/* All Orders */}
              <div>
                <h2 className="text-xl font-semibold mb-6">Order History</h2>
                <div className="space-y-6">
                  {orders.map((order, index) => {
                    const status = statusConfig[order.status as keyof typeof statusConfig];
                    const StatusIcon = status?.icon || Clock;

                    return (
                      <motion.div
                        key={order.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: index * 0.1 }}
                      >
                        <Card className="hover:shadow-lg transition-shadow">
                          <CardHeader>
                            <div className="flex items-center justify-between">
                              <CardTitle className="text-lg">
                                Order #{order.id.slice(-8).toUpperCase()}
                              </CardTitle>
                              <Badge 
                                className={`${status?.color || 'bg-gray-500'} text-white`}
                                data-testid={`order-status-${order.id}`}
                              >
                                <StatusIcon className="w-3 h-3 mr-1" />
                                {status?.label || order.status}
                              </Badge>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <div className="grid md:grid-cols-3 gap-6">
                              <div>
                                <h4 className="font-semibold text-gray-900 mb-2">Order Details</h4>
                                <p className="text-sm text-gray-600 mb-1">
                                  From: {order.pharmacy.name}
                                </p>
                                <p className="text-sm text-gray-600 mb-1">
                                  Items: {order.items.length} medicine{order.items.length !== 1 ? 's' : ''}
                                </p>
                                <p className="text-sm text-gray-600">
                                  Total: <span className="font-semibold text-medical-blue">${order.totalAmount}</span>
                                </p>
                              </div>

                              <div>
                                <h4 className="font-semibold text-gray-900 mb-2">Delivery Info</h4>
                                <p className="text-sm text-gray-600 mb-1">
                                  Address: {order.deliveryAddress}
                                </p>
                                <p className="text-sm text-gray-600 mb-1">
                                  Phone: {order.deliveryPhone}
                                </p>
                                <p className="text-sm text-gray-600">
                                  Payment: {order.paymentMethod.toUpperCase()}
                                </p>
                              </div>

                              <div>
                                <h4 className="font-semibold text-gray-900 mb-2">Items</h4>
                                <div className="space-y-1">
                                  {order.items.slice(0, 3).map((item) => (
                                    <p key={item.id} className="text-sm text-gray-600">
                                      {item.quantity}x {item.medicine.name}
                                    </p>
                                  ))}
                                  {order.items.length > 3 && (
                                    <p className="text-sm text-gray-500">
                                      +{order.items.length - 3} more items
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="mt-4 pt-4 border-t border-gray-200 text-sm text-gray-500">
                              Ordered on {new Date(order.createdAt).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      <Footer />
    </div>
  );
}
