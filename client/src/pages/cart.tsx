import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useCart } from "@/hooks/use-cart";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { Minus, Plus, Trash2, ShoppingCart, CreditCard, Smartphone } from "lucide-react";
import { motion } from "framer-motion";

const checkoutSchema = z.object({
  deliveryAddress: z.string().min(5, "Delivery address is required"),
  deliveryPhone: z.string().min(10, "Valid phone number is required"),
  paymentMethod: z.enum(["click", "payme", "cash"]),
});

type CheckoutForm = z.infer<typeof checkoutSchema>;

export default function Cart() {
  const [isLoading, setIsLoading] = useState(false);
  const { items, updateQuantity, removeItem, clearCart, totalAmount } = useCart();
  const { user } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const form = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      deliveryAddress: user?.address || "",
      deliveryPhone: user?.phone || "",
      paymentMethod: "click",
    },
  });

  const createOrderMutation = useMutation({
    mutationFn: (orderData: any) => api.createOrder(orderData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      clearCart();
      toast({
        title: "Order Placed Successfully!",
        description: "Your order has been submitted and is being processed.",
      });
      navigate("/orders");
    },
    onError: (error: any) => {
      toast({
        title: "Order Failed",
        description: error.message || "There was an error placing your order.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: CheckoutForm) => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (items.length === 0) {
      toast({
        title: "Cart is Empty",
        description: "Please add some medicines to your cart before checkout.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    try {
      // Group items by pharmacy
      const pharmacyGroups = items.reduce((groups, item) => {
        const pharmacyId = item.medicine.pharmacyId;
        if (!groups[pharmacyId]) {
          groups[pharmacyId] = [];
        }
        groups[pharmacyId].push(item);
        return groups;
      }, {} as Record<string, typeof items>);

      // Create order for each pharmacy
      for (const [pharmacyId, pharmacyItems] of Object.entries(pharmacyGroups)) {
        const pharmacyTotal = pharmacyItems.reduce(
          (sum, item) => sum + (typeof item.medicine.price === 'string' ? parseFloat(item.medicine.price) : item.medicine.price) * item.quantity,
          0
        );

        const orderData = {
          pharmacyId,
          totalAmount: pharmacyTotal.toString(),
          deliveryAddress: data.deliveryAddress,
          deliveryPhone: data.deliveryPhone,
          paymentMethod: data.paymentMethod,
          items: pharmacyItems.map((item) => ({
            medicineId: item.medicine.id,
            quantity: item.quantity,
            price: item.medicine.price,
          })),
        };

        await createOrderMutation.mutateAsync(orderData);
      }
    } catch (error) {
      // Error handled in mutation
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-medical-light">
        <Header onCartToggle={() => {}} />
        <div className="flex items-center justify-center py-20">
          <Card className="w-full max-w-md">
            <CardContent className="text-center pt-6">
              <ShoppingCart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Login Required</h2>
              <p className="text-gray-600 mb-6">Please log in to view your cart and checkout.</p>
              <Button asChild className="w-full" data-testid="login-to-checkout">
                <a href="/login">Login to Continue</a>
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
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart & Checkout</h1>

          {items.length === 0 ? (
            <Card className="text-center py-16">
              <CardContent>
                <ShoppingCart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h2 className="text-xl font-semibold mb-2">Your cart is empty</h2>
                <p className="text-gray-600 mb-6">Add some medicines to get started!</p>
                <Button asChild data-testid="browse-medicines">
                  <a href="/medicines">Browse Medicines</a>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid lg:grid-cols-2 gap-12">
              {/* Cart Items */}
              <div>
                <h2 className="text-xl font-semibold mb-6">Order Items ({items.length})</h2>
                <div className="space-y-4">
                  {items.map((item) => (
                    <motion.div
                      key={item.medicine.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center space-x-4 bg-white p-6 rounded-xl shadow-sm"
                      data-testid={`cart-item-${item.medicine.id}`}
                    >
                      <img
                        src={item.medicine.imageUrl || "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=80&h=80&fit=crop"}
                        alt={item.medicine.name}
                        className="w-20 h-20 object-cover rounded-lg"
                      />

                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900" data-testid={`item-name-${item.medicine.id}`}>
                          {item.medicine.name}
                        </h3>
                        <p className="text-sm text-gray-600">
                          From Pharmacy
                        </p>
                        <p className="text-medical-blue font-semibold" data-testid={`item-price-${item.medicine.id}`}>
                          {parseFloat(item.medicine.price).toLocaleString()} som each
                        </p>
                      </div>

                      <div className="flex items-center space-x-3">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateQuantity(item.medicine.id, item.quantity - 1)}
                          className="w-8 h-8 p-0"
                          data-testid={`decrease-${item.medicine.id}`}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        
                        <span className="w-8 text-center font-semibold" data-testid={`quantity-${item.medicine.id}`}>
                          {item.quantity}
                        </span>
                        
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateQuantity(item.medicine.id, item.quantity + 1)}
                          className="w-8 h-8 p-0"
                          data-testid={`increase-${item.medicine.id}`}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeItem(item.medicine.id)}
                          className="text-red-500 hover:text-red-700 p-2"
                          data-testid={`remove-${item.medicine.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Checkout Form */}
              <div>
                <Card>
                  <CardHeader>
                    <CardTitle>Checkout Details</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <FormField
                          control={form.control}
                          name="deliveryAddress"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Delivery Address</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="Enter your delivery address" 
                                  {...field} 
                                  data-testid="delivery-address-input"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="deliveryPhone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Phone Number</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="Your phone number for delivery" 
                                  {...field} 
                                  data-testid="delivery-phone-input"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="paymentMethod"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Payment Method</FormLabel>
                              <FormControl>
                                <RadioGroup
                                  onValueChange={field.onChange}
                                  defaultValue={field.value}
                                  className="grid grid-cols-1 gap-4"
                                >
                                  <div className="flex items-center space-x-3 border rounded-lg p-4">
                                    <RadioGroupItem value="click" id="click" />
                                    <Label htmlFor="click" className="flex items-center space-x-2 cursor-pointer flex-1">
                                      <CreditCard className="h-5 w-5 text-blue-600" />
                                      <span>Click Payment</span>
                                    </Label>
                                  </div>
                                  <div className="flex items-center space-x-3 border rounded-lg p-4">
                                    <RadioGroupItem value="payme" id="payme" />
                                    <Label htmlFor="payme" className="flex items-center space-x-2 cursor-pointer flex-1">
                                      <Smartphone className="h-5 w-5 text-green-600" />
                                      <span>Payme</span>
                                    </Label>
                                  </div>
                                  <div className="flex items-center space-x-3 border rounded-lg p-4">
                                    <RadioGroupItem value="cash" id="cash" />
                                    <Label htmlFor="cash" className="flex items-center space-x-2 cursor-pointer flex-1">
                                      <span className="w-5 h-5 bg-gray-600 rounded-full flex items-center justify-center text-white text-xs">$</span>
                                      <span>Cash on Delivery</span>
                                    </Label>
                                  </div>
                                </RadioGroup>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div className="border-t pt-6">
                          <div className="flex justify-between items-center text-lg font-bold mb-6">
                            <span>Total Amount:</span>
                            <span className="text-medical-blue" data-testid="total-amount">
                              ${totalAmount.toFixed(2)}
                            </span>
                          </div>

                          <Button
                            type="submit"
                            className="w-full bg-medical-green hover:bg-medical-green-dark"
                            disabled={isLoading || items.length === 0}
                            data-testid="place-order-button"
                          >
                            {isLoading ? "Placing Order..." : "Place Order"}
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      <Footer />
    </div>
  );
}
