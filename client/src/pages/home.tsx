import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useTranslation } from "@/lib/i18n";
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
  const { t } = useTranslation();

  const { data: pharmacies = [] } = useQuery({
    queryKey: ["/api/pharmacies"],
    queryFn: () => api.getPharmacies(),
  });

  const { data: medicines = [] } = useQuery({
    queryKey: ["/api/medicines", { category: selectedCategory === "all" ? undefined : selectedCategory }],
    queryFn: () => api.getMedicines({ category: selectedCategory === "all" ? undefined : selectedCategory }),
  });

  const categories = [
    { id: "all", label: t.allCategories },
    { id: "prescription", label: t.prescription },
    { id: "otc", label: t.otc },
    { id: "vitamins", label: t.vitamins },
    { id: "supplements", label: t.supplements },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      <Header onCartToggle={() => setCartOpen(true)} />
      
      <Hero />

      {/* Featured Pharmacies */}
      <section className="py-16 bg-white/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent mb-4"
            >
              {t.featuredPharmacies}
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-xl text-gray-600 max-w-2xl mx-auto"
            >
              {t.findTrustedPharmacies}
            </motion.p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {pharmacies.slice(0, 3).map((pharmacy: any, index: number) => (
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
      <section className="py-16 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent mb-4"
            >
              {t.popularMedicines}
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-xl text-gray-600 max-w-2xl mx-auto"
            >
              {t.findMedicines}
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
            {medicines.slice(0, 8).map((medicine: any, index: number) => (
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
              asChild 
              size="lg" 
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
              data-testid="view-all-medicines"
            >
              <a href="/medicines">{t.viewAll}</a>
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
