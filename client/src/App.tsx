import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { CartProvider } from "@/contexts/CartContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Pharmacies from "@/pages/pharmacies";
import Medicines from "@/pages/medicines";
import Cart from "@/pages/cart";
import Orders from "@/pages/orders";
import Dashboard from "@/pages/dashboard";
import PharmacyAdmin from "@/pages/pharmacy-admin";
import PharmacyOwnerDashboard from "@/pages/PharmacyOwnerDashboard";
import PharmacySellerDashboard from "@/pages/PharmacySellerDashboard";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/pharmacies" component={Pharmacies} />
      <Route path="/medicines" component={Medicines} />
      <Route path="/cart" component={Cart} />
      <Route path="/orders" component={Orders} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/pharmacy-admin" component={PharmacyAdmin} />
      <Route path="/pharmacy-owner" component={PharmacyOwnerDashboard} />
      <Route path="/pharmacy-seller" component={PharmacySellerDashboard} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <TooltipProvider>
          <AuthProvider>
            <CartProvider>
              <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
                <Router />
              </div>
              <Toaster />
            </CartProvider>
          </AuthProvider>
        </TooltipProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
