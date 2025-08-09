import { Star, MapPin, Clock, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PharmacyWithMedicines } from "@shared/schema";
import { motion } from "framer-motion";
import { Link } from "wouter";

interface PharmacyCardProps {
  pharmacy: PharmacyWithMedicines;
}

export default function PharmacyCard({ pharmacy }: PharmacyCardProps) {
  const defaultImage = "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=400&h=250&fit=crop";

  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="bg-white rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow duration-300 overflow-hidden group">
        <div className="relative">
          <img
            src={defaultImage}
            alt={`${pharmacy.name} storefront`}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <Button
            variant="ghost"
            size="sm"
            className="absolute top-3 right-3 p-2 bg-white/80 hover:bg-white rounded-full"
            data-testid={`favorite-pharmacy-${pharmacy.id}`}
          >
            <Heart className="h-4 w-4 text-gray-400 hover:text-red-500 transition-colors" />
          </Button>
        </div>

        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-3">
            <h3 className="text-xl font-bold text-gray-900 line-clamp-1" data-testid={`pharmacy-name-${pharmacy.id}`}>
              {pharmacy.name}
            </h3>
            <div className="flex items-center space-x-1">
              <Star className="h-4 w-4 text-yellow-400 fill-current" />
              <span className="text-sm font-semibold text-gray-700" data-testid={`pharmacy-rating-${pharmacy.id}`}>
                {pharmacy.rating || "4.8"}
              </span>
            </div>
          </div>

          <p className="text-gray-600 mb-4 line-clamp-2" data-testid={`pharmacy-description-${pharmacy.id}`}>
            {pharmacy.description}
          </p>

          <div className="space-y-2 mb-4">
            <div className="flex items-center text-sm text-gray-600">
              <MapPin className="h-4 w-4 text-medical-blue mr-2 flex-shrink-0" />
              <span className="line-clamp-1" data-testid={`pharmacy-address-${pharmacy.id}`}>
                {pharmacy.address}
              </span>
            </div>
            <div className="flex items-center text-sm text-gray-600">
              <Clock className="h-4 w-4 text-medical-green mr-2 flex-shrink-0" />
              <span data-testid={`pharmacy-delivery-time-${pharmacy.id}`}>
                {pharmacy.deliveryTime} delivery
              </span>
            </div>
          </div>

          <div className="flex space-x-2">
            <Button 
              asChild
              className="flex-1 bg-medical-blue text-white hover:bg-medical-blue-dark transition-colors font-semibold"
              data-testid={`browse-medicines-${pharmacy.id}`}
            >
              <Link href={`/medicines?pharmacyId=${pharmacy.id}`}>
                Browse Medicines
              </Link>
            </Button>
          </div>

          {pharmacy.medicines.length > 0 && (
            <div className="mt-3 pt-3 border-t border-gray-100">
              <p className="text-xs text-gray-500">
                {pharmacy.medicines.length} medicines available
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
