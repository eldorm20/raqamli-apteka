import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Shield, Truck, UserCheck } from "lucide-react";
import { motion } from "framer-motion";
import ThreeBottle from "./ThreeBottle";

export default function Hero() {
  const [search, setSearch] = useState("");
  const [, navigate] = useLocation();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/medicines?search=${encodeURIComponent(search.trim())}`);
    }
  };

  const trustIndicators = [
    { icon: Shield, text: "FDA Approved" },
    { icon: Truck, text: "Same Day Delivery" },
    { icon: UserCheck, text: "Licensed Pharmacies" },
  ];

  return (
    <section className="bg-gradient-to-br from-medical-blue to-medical-blue-dark text-white py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.h1 
              className="text-4xl lg:text-6xl font-bold leading-tight mb-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              Your Health, <br />
              <span className="text-medical-green">Delivered</span>
            </motion.h1>
            
            <motion.p 
              className="text-xl text-blue-100 mb-8 leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              Order medicines from verified pharmacies with fast, reliable delivery. 
              Professional healthcare at your fingertips.
            </motion.p>

            {/* Search Bar */}
            <motion.div 
              className="bg-white rounded-2xl p-4 shadow-2xl mb-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <Input
                    type="text"
                    placeholder="Search medicines, vitamins, supplements..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-medical-blue focus:border-transparent text-gray-900"
                    data-testid="search-input"
                  />
                </div>
                <Button
                  type="submit"
                  className="bg-medical-green text-white px-8 py-3 rounded-xl hover:bg-medical-green-dark transition-colors font-semibold whitespace-nowrap"
                  data-testid="search-button"
                >
                  <Search className="mr-2 h-4 w-4" />
                  Search
                </Button>
              </form>
            </motion.div>

            {/* Trust Indicators */}
            <motion.div 
              className="flex flex-wrap items-center gap-6 text-blue-100"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
            >
              {trustIndicators.map((indicator, index) => (
                <motion.div
                  key={indicator.text}
                  className="flex items-center space-x-2"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 1 + index * 0.1 }}
                >
                  <indicator.icon className="text-medical-green h-5 w-5" />
                  <span>{indicator.text}</span>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          <motion.div 
            className="lg:text-right"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <ThreeBottle />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
