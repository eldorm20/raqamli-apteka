import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { api } from "@/lib/api";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MedicineCard from "@/components/MedicineCard";
import CartSidebar from "@/components/CartSidebar";
import PharmacyChat from "@/components/PharmacyChat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Filter, Pill, MessageCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function Medicines() {
  const [cartOpen, setCartOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedPharmacy, setSelectedPharmacy] = useState("");
  const [location] = useLocation();

  // Parse URL parameters
  useEffect(() => {
    const params = new URLSearchParams(location.split("?")[1] || "");
    const search = params.get("search");
    const category = params.get("category");
    const pharmacyId = params.get("pharmacyId");
    
    if (search) setSearchTerm(search);
    if (category) setSelectedCategory(category);
    if (pharmacyId) setSelectedPharmacy(pharmacyId);
  }, [location]);

  const { data: medicines = [], isLoading } = useQuery({
    queryKey: [
      "/api/medicines",
      {
        search: searchTerm || undefined,
        category: selectedCategory === "all" ? undefined : selectedCategory,
        pharmacyId: selectedPharmacy || undefined,
      },
    ],
    queryFn: () =>
      api.getMedicines({
        search: searchTerm || undefined,
        category: selectedCategory === "all" ? undefined : selectedCategory,
        pharmacyId: selectedPharmacy || undefined,
      }),
  });

  const { data: pharmacies = [] } = useQuery({
    queryKey: ["/api/pharmacies"],
    queryFn: () => api.getPharmacies(),
  });

  const categories = [
    { id: "all", label: "All Medicines", color: "bg-medical-blue" },
    { id: "prescription", label: "Prescription", color: "bg-red-500" },
    { id: "otc", label: "Over-the-Counter", color: "bg-medical-green" },
    { id: "vitamins", label: "Vitamins", color: "bg-yellow-500" },
    { id: "supplements", label: "Supplements", color: "bg-purple-500" },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // The search will be triggered by the useQuery dependency
  };

  return (
    <div className="min-h-screen bg-medical-light">
      <Header onCartToggle={() => setCartOpen(true)} />

      {/* Page Header */}
      <section className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Medicine Catalog
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
              Find the medicines you need from our extensive catalog of verified products.
            </p>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <Input
                    type="text"
                    placeholder="Search medicines, vitamins, supplements..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 rounded-xl"
                    data-testid="medicine-search-input"
                  />
                </div>
                <Button
                  type="submit"
                  className="bg-medical-green text-white px-8 py-3 rounded-xl hover:bg-medical-green-dark"
                  data-testid="search-medicines-button"
                >
                  <Search className="mr-2 h-4 w-4" />
                  Search
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      </section>

      {/* Filters */}
      <section className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Category Filters */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Categories</h3>
            <div className="flex flex-wrap gap-3">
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
                  data-testid={`category-filter-${category.id}`}
                >
                  {category.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Pharmacy Filter */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Pharmacy</h3>
            <select
              value={selectedPharmacy}
              onChange={(e) => setSelectedPharmacy(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-medical-blue focus:border-transparent"
              data-testid="pharmacy-filter-select"
            >
              <option value="">All Pharmacies</option>
              {pharmacies.map((pharmacy: any) => (
                <option key={pharmacy.id} value={pharmacy.id}>
                  {pharmacy.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Medicines Grid */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl p-5 animate-pulse">
                  <div className="w-full h-48 bg-gray-200 rounded mb-4"></div>
                  <div className="h-6 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded mb-4"></div>
                  <div className="h-10 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          ) : medicines.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-16"
            >
              <Pill className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No medicines found</h3>
              <p className="text-gray-600 mb-6">
                {searchTerm || selectedCategory !== "all" || selectedPharmacy
                  ? "Try adjusting your search criteria or filters"
                  : "No medicines are available at the moment"}
              </p>
              {(searchTerm || selectedCategory !== "all" || selectedPharmacy) && (
                <div className="flex gap-3 justify-center">
                  {searchTerm && (
                    <Button
                      onClick={() => setSearchTerm("")}
                      variant="outline"
                      data-testid="clear-search-button"
                    >
                      Clear Search
                    </Button>
                  )}
                  {selectedCategory !== "all" && (
                    <Button
                      onClick={() => setSelectedCategory("all")}
                      variant="outline"
                      data-testid="clear-category-button"
                    >
                      All Categories
                    </Button>
                  )}
                  {selectedPharmacy && (
                    <Button
                      onClick={() => setSelectedPharmacy("")}
                      variant="outline"
                      data-testid="clear-pharmacy-button"
                    >
                      All Pharmacies
                    </Button>
                  )}
                </div>
              )}
            </motion.div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-8">
                <p className="text-gray-600">
                  Showing {medicines.length} medicine{medicines.length !== 1 ? "s" : ""}
                  {searchTerm && ` for "${searchTerm}"`}
                  {selectedCategory !== "all" && ` in ${categories.find(c => c.id === selectedCategory)?.label}`}
                </p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {medicines.map((medicine: any, index: number) => (
                  <motion.div
                    key={medicine.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                  >
                    <MedicineCard medicine={medicine} />
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />
      
      <CartSidebar 
        isOpen={cartOpen} 
        onClose={() => setCartOpen(false)} 
      />
      
      <PharmacyChat
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        pharmacyName="MedConnect Support"
      />

      {/* Floating Chat Button */}
      {!chatOpen && (
        <Button
          onClick={() => setChatOpen(true)}
          className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-medical-green hover:bg-medical-green/90 shadow-lg"
          data-testid="chat-button"
        >
          <MessageCircle className="h-6 w-6 text-white" />
        </Button>
      )}
    </div>
  );
}
