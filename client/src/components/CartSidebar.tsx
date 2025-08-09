import { X, Minus, Plus, Trash2, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { useAuth } from "@/hooks/use-auth";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CartSidebar({ isOpen, onClose }: CartSidebarProps) {
  const { items, updateQuantity, removeItem, totalAmount, clearCart } = useCart();
  const { user } = useAuth();

  const handleQuantityChange = (medicineId: string, newQuantity: number) => {
    updateQuantity(medicineId, newQuantity);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden" data-testid="cart-sidebar">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black bg-opacity-50"
            onClick={onClose}
          />

          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-xl"
          >
            <div className="flex flex-col h-full">
              {/* Cart Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900" data-testid="cart-title">
                  Shopping Cart ({items.length})
                </h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClose}
                  className="p-2 text-gray-400 hover:text-gray-600"
                  data-testid="close-cart"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>

              {/* Cart Items */}
              <div className="flex-1 overflow-y-auto p-6">
                {items.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-gray-500 mb-4">Your cart is empty</p>
                    <Button onClick={onClose} data-testid="continue-shopping-empty">
                      Continue Shopping
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {items.map((item) => (
                      <motion.div
                        key={item.medicine.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -100 }}
                        className="flex items-center space-x-4 bg-gray-50 p-4 rounded-lg"
                        data-testid={`cart-item-${item.medicine.id}`}
                      >
                        <img
                          src={item.medicine.imageUrl || "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=80&h=80&fit=crop"}
                          alt={item.medicine.name}
                          className="w-16 h-16 object-cover rounded-lg"
                        />

                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 line-clamp-1" data-testid={`cart-item-name-${item.medicine.id}`}>
                            {item.medicine.name}
                          </h3>
                          <p className="text-sm text-gray-600" data-testid={`cart-item-price-${item.medicine.id}`}>
                            {item.medicine.price.toLocaleString()} som each
                          </p>

                          <div className="flex items-center space-x-2 mt-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleQuantityChange(item.medicine.id, item.quantity - 1)}
                              className="w-8 h-8 p-0"
                              data-testid={`decrease-quantity-${item.medicine.id}`}
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            
                            <span className="w-8 text-center font-semibold" data-testid={`cart-item-quantity-${item.medicine.id}`}>
                              {item.quantity}
                            </span>
                            
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleQuantityChange(item.medicine.id, item.quantity + 1)}
                              className="w-8 h-8 p-0"
                              data-testid={`increase-quantity-${item.medicine.id}`}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                            
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeItem(item.medicine.id)}
                              className="ml-4 text-red-500 hover:text-red-700 p-1"
                              data-testid={`remove-item-${item.medicine.id}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              {/* Cart Footer */}
              {items.length > 0 && (
                <div className="border-t border-gray-200 p-6 space-y-4">
                  <div className="flex justify-between items-center text-lg font-bold">
                    <span>Total:</span>
                    <span className="text-medical-blue" data-testid="cart-total">
                      ${totalAmount.toFixed(2)}
                    </span>
                  </div>

                  {user ? (
                    <Button
                      asChild
                      className="w-full bg-medical-green text-white hover:bg-medical-green-dark transition-colors font-semibold"
                      data-testid="proceed-to-checkout"
                    >
                      <Link href="/cart" onClick={onClose}>
                        <CreditCard className="mr-2 h-4 w-4" />
                        Proceed to Checkout
                      </Link>
                    </Button>
                  ) : (
                    <Button
                      asChild
                      className="w-full bg-medical-blue text-white hover:bg-medical-blue-dark transition-colors font-semibold"
                      data-testid="login-to-checkout"
                    >
                      <Link href="/login" onClick={onClose}>
                        Login to Checkout
                      </Link>
                    </Button>
                  )}

                  <Button
                    variant="outline"
                    onClick={onClose}
                    className="w-full border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors font-semibold"
                    data-testid="continue-shopping"
                  >
                    Continue Shopping
                  </Button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
