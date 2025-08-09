import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { OrderWithItems } from "@shared/schema";
import { 
  CheckCircle, 
  Clock, 
  Package, 
  Truck, 
  Home, 
  Phone, 
  MapPin,
  User
} from "lucide-react";
import { motion } from "framer-motion";

interface OrderTrackingProps {
  order: OrderWithItems;
}

const statusConfig = {
  pending: { 
    icon: Clock, 
    color: "bg-yellow-500", 
    label: "Order Confirmed",
    description: "Your order has been received and confirmed",
    active: true
  },
  confirmed: { 
    icon: CheckCircle, 
    color: "bg-medical-blue", 
    label: "Payment Processed",
    description: "Payment confirmed, preparing your order",
    active: true
  },
  preparing: { 
    icon: Package, 
    color: "bg-medical-blue", 
    label: "Order Prepared",
    description: "Pharmacy has prepared your medicines",
    active: true
  },
  out_for_delivery: { 
    icon: Truck, 
    color: "bg-medical-blue", 
    label: "Out for Delivery",
    description: "Your order is on its way to your location",
    active: true,
    animated: true
  },
  delivered: { 
    icon: Home, 
    color: "bg-medical-green", 
    label: "Delivered",
    description: "Order delivered to your doorstep",
    active: true
  },
  cancelled: { 
    icon: CheckCircle, 
    color: "bg-red-500", 
    label: "Cancelled",
    description: "Order has been cancelled",
    active: true
  },
};

const trackingSteps = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered'];

export default function OrderTracking({ order }: OrderTrackingProps) {
  const currentStatusIndex = trackingSteps.indexOf(order.status);
  const estimatedDelivery = order.estimatedDelivery ? 
    new Date(order.estimatedDelivery) : 
    new Date(Date.now() + 30 * 60 * 1000); // 30 minutes from now

  const getStepStatus = (stepIndex: number) => {
    if (order.status === 'cancelled') {
      return stepIndex === 0 ? 'completed' : 'inactive';
    }
    
    if (stepIndex <= currentStatusIndex) {
      return 'completed';
    } else if (stepIndex === currentStatusIndex + 1) {
      return 'current';
    } else {
      return 'inactive';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <Card className="overflow-hidden">
        {/* Order Header */}
        <CardHeader className="bg-gradient-to-r from-medical-blue to-medical-blue-dark text-white">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-2xl">
                Order #{order.id.slice(-8).toUpperCase()}
              </CardTitle>
              <p className="text-blue-100 mt-2">
                {order.items.map(item => item.medicine.name).join(" + ")}
              </p>
              <div className="flex items-center gap-4 mt-4 text-sm">
                <Badge 
                  className={`${statusConfig[order.status as keyof typeof statusConfig]?.color || 'bg-gray-500'} text-white border-0`}
                  data-testid={`order-status-badge-${order.id}`}
                >
                  {statusConfig[order.status as keyof typeof statusConfig]?.label || order.status}
                </Badge>
                {order.status === 'out_for_delivery' && (
                  <span className="text-blue-100">
                    Expected: {Math.max(0, Math.ceil((estimatedDelivery.getTime() - Date.now()) / (1000 * 60)))} min
                  </span>
                )}
              </div>
            </div>
            
            <div className="text-right">
              <img
                src="https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=300&h=200&fit=crop"
                alt="Delivery illustration"
                className="rounded-2xl w-48 h-32 object-cover shadow-lg"
                data-testid={`order-delivery-image-${order.id}`}
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6">
          {/* Order Timeline */}
          <div className="mb-8">
            <h3 className="font-semibold text-gray-900 mb-6">Order Progress</h3>
            <div className="space-y-8">
              {trackingSteps.map((step, index) => {
                const stepConfig = statusConfig[step as keyof typeof statusConfig];
                const StepIcon = stepConfig.icon;
                const stepStatus = getStepStatus(index);
                
                const getTimeForStep = (step: string) => {
                  const baseTime = new Date(order.createdAt);
                  switch (step) {
                    case 'pending':
                      return baseTime;
                    case 'confirmed':
                      return new Date(baseTime.getTime() + 15 * 60 * 1000); // +15 min
                    case 'preparing':
                      return new Date(baseTime.getTime() + 30 * 60 * 1000); // +30 min
                    case 'out_for_delivery':
                      return new Date(baseTime.getTime() + 45 * 60 * 1000); // +45 min
                    case 'delivered':
                      return estimatedDelivery;
                    default:
                      return baseTime;
                  }
                };

                const shouldShowTime = stepStatus === 'completed' || 
                  (stepStatus === 'current' && order.status !== 'delivered');

                return (
                  <div key={step} className="flex items-center space-x-4">
                    <div className={`
                      w-12 h-12 rounded-full flex items-center justify-center
                      ${stepStatus === 'completed' ? 'bg-medical-green' : 
                        stepStatus === 'current' ? 'bg-medical-blue animate-pulse-medical' : 
                        'bg-gray-300'}
                    `}>
                      <StepIcon className={`
                        h-5 w-5 
                        ${stepStatus === 'completed' || stepStatus === 'current' ? 'text-white' : 'text-gray-500'}
                      `} />
                    </div>
                    
                    <div className="flex-1">
                      <h4 className={`font-bold ${
                        stepStatus === 'completed' || stepStatus === 'current' ? 
                        'text-gray-900' : 'text-gray-500'
                      }`}>
                        {stepConfig.label}
                      </h4>
                      <p className={`text-sm ${
                        stepStatus === 'completed' || stepStatus === 'current' ? 
                        'text-gray-600' : 'text-gray-400'
                      }`}>
                        {stepConfig.description}
                      </p>
                      {shouldShowTime && (
                        <p className="text-xs text-gray-400 mt-1">
                          {index <= currentStatusIndex ? 
                            getTimeForStep(step).toLocaleString() : 
                            `Expected: ${getTimeForStep(step).toLocaleTimeString()}`
                          }
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Order Details Grid */}
          <div className="grid md:grid-cols-2 gap-8">
            {/* Order Items */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Order Items</h4>
              <div className="space-y-3">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <img
                      src={item.medicine.imageUrl || "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=60&h=60&fit=crop"}
                      alt={item.medicine.name}
                      className="w-12 h-12 object-cover rounded"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{item.medicine.name}</p>
                      <p className="text-sm text-gray-600">
                        {item.quantity}x ${item.price} = ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
                <div className="border-t pt-3 mt-3">
                  <div className="flex justify-between font-semibold">
                    <span>Total:</span>
                    <span className="text-medical-blue">${order.totalAmount}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Delivery Information */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Delivery Information</h4>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <MapPin className="h-5 w-5 text-medical-blue mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-gray-900">Delivery Address</p>
                    <p className="text-gray-600" data-testid={`delivery-address-${order.id}`}>
                      {order.deliveryAddress}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Phone className="h-5 w-5 text-medical-blue flex-shrink-0" />
                  <div>
                    <p className="font-medium text-gray-900">Contact Number</p>
                    <p className="text-gray-600" data-testid={`delivery-phone-${order.id}`}>
                      {order.deliveryPhone}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <User className="h-5 w-5 text-medical-blue flex-shrink-0" />
                  <div>
                    <p className="font-medium text-gray-900">From Pharmacy</p>
                    <p className="text-gray-600">{order.pharmacy.name}</p>
                    <p className="text-sm text-gray-500">{order.pharmacy.address}</p>
                  </div>
                </div>

                {/* Delivery Contact (mock) */}
                {order.status === 'out_for_delivery' && (
                  <div className="mt-6 p-4 bg-medical-light rounded-lg border border-medical-blue/20">
                    <h5 className="font-semibold text-gray-900 mb-3">Delivery Contact</h5>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-medical-blue rounded-full flex items-center justify-center">
                          <User className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">Ahmed Nazarov</p>
                          <p className="text-sm text-gray-600">+998 90 123 45 67</p>
                        </div>
                      </div>
                      <Button 
                        size="sm" 
                        className="bg-medical-green hover:bg-medical-green-dark"
                        data-testid={`call-courier-${order.id}`}
                      >
                        <Phone className="mr-2 h-4 w-4" />
                        Call
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
