import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/hooks/use-cart";
import { useTranslation } from "@/lib/i18n";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { LocationSelector } from "@/components/LocationSelector";
import { PillBottle, ShoppingCart, Menu, X, User, LogOut, Shield, Building } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";

interface HeaderProps {
  onCartToggle: () => void;
}

export default function Header({ onCartToggle }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const { t } = useTranslation();

  const navigation = [
    { name: t.pharmacies, href: "/pharmacies" },
    { name: t.medicines, href: "/medicines" },
    { name: t.orders, href: "/orders" },
  ];

  const isActive = (path: string) => location === path;

  const getRoleIcon = (role?: string) => {
    switch (role) {
      case 'pharmacy_admin':
      case 'pharmacy_owner':
        return <Building className="h-4 w-4" />;
      case 'super_admin':
        return <Shield className="h-4 w-4" />;
      default:
        return <User className="h-4 w-4" />;
    }
  };

  const getRoleBadge = (role?: string) => {
    switch (role) {
      case 'pharmacy_owner':
        return <Badge variant="secondary" className="bg-purple-100 text-purple-700 text-xs">Owner</Badge>;
      case 'pharmacy_admin':
        return <Badge variant="secondary" className="bg-blue-100 text-blue-700 text-xs">Admin</Badge>;
      case 'pharmacy_seller':
        return <Badge variant="secondary" className="bg-green-100 text-green-700 text-xs">Seller</Badge>;
      case 'super_admin':
        return <Badge variant="secondary" className="bg-red-100 text-red-700 text-xs">Super Admin</Badge>;
      default:
        return null;
    }
  };

  return (
    <header className="bg-white/95 backdrop-blur-sm shadow-stripe border-b border-gray-200 sticky top-0 z-50">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3" data-testid="logo-link">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl flex items-center justify-center shadow-medical">
              <PillBottle className="text-white text-lg" />
            </div>
            <span className="text-xl font-bold text-gradient">MedConnect</span>
          </Link>

          {/* Location Selector */}
          <div className="hidden sm:block">
            <LocationSelector />
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`font-medium transition-colors ${
                  isActive(item.href)
                    ? "text-medical-blue"
                    : "text-gray-700 hover:text-medical-blue"
                }`}
                data-testid={`nav-${item.name.toLowerCase()}`}
              >
                {item.name}
              </Link>
            ))}
          </div>

          {/* User Actions */}
          <div className="flex items-center space-x-2">
            {/* Cart */}
            <Button
              variant="ghost"
              size="sm"
              onClick={onCartToggle}
              className="relative p-2 text-gray-700 hover:text-medical-blue transition-colors"
              data-testid="cart-button"
            >
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 bg-medical-green text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-semibold"
                  data-testid="cart-count"
                >
                  {totalItems}
                </motion.span>
              )}
            </Button>

            {/* Language Switcher */}
            <LanguageSwitcher />

            {/* User Menu */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="flex items-center space-x-2" data-testid="user-menu">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-blue-700 rounded-full flex items-center justify-center">
                      <User className="h-4 w-4 text-white" />
                    </div>
                    <span className="hidden sm:inline font-medium text-gray-700">
                      {user.firstName}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem asChild data-testid="dashboard-link">
                    <Link href="/dashboard" className="flex items-center space-x-2">
                      <User className="h-4 w-4" />
                      <span>{t.dashboard}</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={logout} data-testid="logout-button">
                    <LogOut className="h-4 w-4 mr-2" />
                    <span>{t.logout}</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center space-x-2">
                <Button asChild variant="ghost" size="sm" data-testid="login-button">
                  <Link href="/login">{t.login}</Link>
                </Button>
                <Button asChild size="sm" className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800" data-testid="register-button">
                  <Link href="/register">{t.register}</Link>
                </Button>
              </div>
            )}

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="mobile-menu-button"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-gray-200 bg-white"
            data-testid="mobile-menu"
          >
            <div className="px-4 py-3 space-y-3">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`block font-medium ${
                    isActive(item.href)
                      ? "text-medical-blue"
                      : "text-gray-700"
                  }`}
                  onClick={() => setMobileMenuOpen(false)}
                  data-testid={`mobile-nav-${item.name.toLowerCase()}`}
                >
                  {item.name}
                </Link>
              ))}
              
              {!user && (
                <div className="pt-3 border-t border-gray-200 space-y-2">
                  <Button asChild className="w-full" data-testid="mobile-login-button">
                    <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                      Login
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="w-full" data-testid="mobile-register-button">
                    <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                      Register
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
