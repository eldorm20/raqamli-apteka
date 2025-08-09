import { ShoppingCart, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MedicineWithPharmacy } from "@shared/schema";
import { useCart } from "@/hooks/use-cart";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { formatUZSSimple } from "@/lib/currency";

interface MedicineCardProps {
  medicine: MedicineWithPharmacy;
}

const categoryColors = {
  prescription: "bg-red-500",
  otc: "bg-medical-green",
  vitamins: "bg-yellow-500",
  supplements: "bg-purple-500",
};

const categoryLabels = {
  prescription: "Rx",
  otc: "OTC",
  vitamins: "Vitamin",
  supplements: "Supplement",
};

export default function MedicineCard({ medicine }: MedicineCardProps) {
  const { addItem } = useCart();
  const { toast } = useToast();

  const handleAddToCart = () => {
    if (medicine.requiresPrescription) {
      toast({
        title: "Prescription Required",
        description: "This medicine requires a valid prescription to purchase.",
        variant: "destructive",
      });
      return;
    }

    if (medicine.stock <= 0) {
      toast({
        title: "Out of Stock",
        description: "This medicine is currently out of stock.",
        variant: "destructive",
      });
      return;
    }

    addItem(medicine);
    toast({
      title: "Added to Cart",
      description: `${medicine.name} has been added to your cart.`,
    });
  };

  const defaultImage = "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=300&h=200&fit=crop";

  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="bg-white rounded-2xl shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden group h-full flex flex-col">
        <div className="relative">
          <img
            src={medicine.imageUrl || defaultImage}
            alt={medicine.name}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <Badge 
            className={`absolute top-3 right-3 text-white text-xs px-2 py-1 rounded-full font-semibold ${
              categoryColors[medicine.category as keyof typeof categoryColors] || "bg-gray-500"
            }`}
            data-testid={`medicine-category-${medicine.id}`}
          >
            {categoryLabels[medicine.category as keyof typeof categoryLabels] || medicine.category}
          </Badge>
        </div>

        <CardContent className="p-5 flex flex-col flex-grow">
          <div className="flex-grow">
            <h3 className="font-bold text-gray-900 text-lg mb-2 line-clamp-2" data-testid={`medicine-name-${medicine.id}`}>
              {medicine.name}
            </h3>

            <p className="text-gray-600 text-sm mb-3 line-clamp-2" data-testid={`medicine-description-${medicine.id}`}>
              {medicine.description}
            </p>

            {medicine.manufacturer && (
              <p className="text-xs text-gray-500 mb-2">
                by {medicine.manufacturer}
              </p>
            )}

            <div className="flex items-center justify-between mb-4">
              <div className="text-2xl font-bold text-medical-blue" data-testid={`medicine-price-${medicine.id}`}>
                {formatUZSSimple(medicine.price)}
              </div>
              <div className="text-sm text-gray-500">
                <span data-testid={`medicine-stock-${medicine.id}`}>
                  {medicine.stock > 0 ? "In Stock" : "Out of Stock"}
                </span>
              </div>
            </div>
          </div>

          {medicine.requiresPrescription ? (
            <Button
              disabled
              className="w-full bg-gray-400 text-white font-semibold cursor-not-allowed"
              data-testid={`medicine-prescription-required-${medicine.id}`}
            >
              <AlertCircle className="mr-2 h-4 w-4" />
              Prescription Required
            </Button>
          ) : (
            <Button
              onClick={handleAddToCart}
              disabled={medicine.stock <= 0}
              className="w-full bg-medical-blue text-white hover:bg-medical-blue-dark disabled:bg-gray-400 transition-colors font-semibold group-hover:bg-medical-green"
              data-testid={`add-to-cart-${medicine.id}`}
            >
              <ShoppingCart className="mr-2 h-4 w-4" />
              {medicine.stock <= 0 ? "Out of Stock" : "Add to Cart"}
            </Button>
          )}

          <div className="mt-2 text-xs text-gray-500">
            From {medicine.pharmacy.name}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
