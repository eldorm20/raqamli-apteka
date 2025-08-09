import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import PharmacyCard from "@/components/PharmacyCard";
import MedicineCard from "@/components/MedicineCard";
import Footer from "@/components/Footer";
import CartSidebar from "@/components/CartSidebar";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function Home() {
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");

  const { data: pharmacies = [] } = useQuery({
    queryKey: ["/api/pharmacies"],
    queryFn: () => api.getPharmacies(),
  });

  const { data: medicines = [] } = useQuery({
    queryKey: ["/api/medicines", { category: selectedCategory === "all" ? undefined : selectedCategory }],
    queryFn: () => api.getMedicines({ category: selectedCategory === "all" ? undefined : selectedCategory }),
  });

  const categories = [
    { id: "all", label: "All Medicines" },
    { id: "prescription", label: "Prescription" },
    { id: "otc", label: "Over-the-Counter" },
    { id: "vitamins", label: "Vitamins" },
    { id: "supplements", label: "Supplements" },
  ];

  return (
    <div className="min-h-screen bg-medical-light">
      <Header onCartToggle={() => setCartOpen(true)} />
      
      <Hero />

      {/* Featured Pharmacies */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4"
            >
              Trusted Partner Pharmacies
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-xl text-gray-600 max-w-2xl mx-auto"
            >
              Choose from our network of verified, licensed pharmacies for safe and reliable medicine delivery.
            </motion.p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {pharmacies.slice(0, 3).map((pharmacy, index) => (
              <motion.div
                key={pharmacy.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <PharmacyCard pharmacy={pharmacy} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Medicine Catalog */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4"
            >
              Popular Medicines
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-xl text-gray-600 max-w-2xl mx-auto"
            >
              Find the medicines you need from our extensive catalog of verified products.
            </motion.p>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap gap-4 mb-8 justify-center">
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? "default" : "outline"}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-6 py-2 rounded-full font-semibold transition-all ${
                  selectedCategory === category.id
                    ? "bg-medical-blue text-white hover:bg-medical-blue-dark"
                    : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                }`}
                data-testid={`filter-${category.id}`}
              >
                {category.label}
              </Button>
            ))}
          </div>

          {/* Medicine Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {medicines.slice(0, 8).map((medicine, index) => (
              <motion.div
                key={medicine.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <MedicineCard medicine={medicine} />
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Button
              variant="outline"
              className="bg-white text-medical-blue border-2 border-medical-blue px-8 py-3 rounded-xl hover:bg-medical-blue hover:text-white transition-colors font-semibold"
              data-testid="view-all-medicines"
            >
              View All Medicines
            </Button>
          </div>
        </div>
      </section>

      <Footer />
      
      <CartSidebar 
        isOpen={cartOpen} 
        onClose={() => setCartOpen(false)} 
      />
    </div>
  );
}
