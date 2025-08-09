import { useState, useEffect } from 'react';
import { MapPin, ChevronDown, Clock, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface Location {
  lat: number;
  lng: number;
  address: string;
  district?: string;
  city?: string;
}

interface DeliveryZone {
  name: string;
  deliveryTime: string;
  isActive: boolean;
  fee: number;
}

const TASHKENT_DISTRICTS: DeliveryZone[] = [
  { name: "Yunusabad District", deliveryTime: "15-30 min", isActive: true, fee: 15000 },
  { name: "Shaykhantaur District", deliveryTime: "20-35 min", isActive: true, fee: 18000 },
  { name: "Mirobod District", deliveryTime: "25-40 min", isActive: true, fee: 20000 },
  { name: "Chilanzar District", deliveryTime: "30-45 min", isActive: true, fee: 22000 },
  { name: "Bektemir District", deliveryTime: "35-50 min", isActive: true, fee: 25000 },
  { name: "Sergeli District", deliveryTime: "40-60 min", isActive: true, fee: 28000 },
  { name: "Yakkasaray District", deliveryTime: "20-35 min", isActive: true, fee: 18000 },
  { name: "Uchtepa District", deliveryTime: "35-50 min", isActive: true, fee: 25000 },
];

export function LocationSelector() {
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchAddress, setSearchAddress] = useState('');
  const [isDetecting, setIsDetecting] = useState(false);

  useEffect(() => {
    // Load saved location from localStorage
    const savedLocation = localStorage.getItem('userLocation');
    if (savedLocation) {
      try {
        setCurrentLocation(JSON.parse(savedLocation));
      } catch (error) {
        console.error('Error loading saved location:', error);
      }
    }
  }, []);

  const detectCurrentLocation = async () => {
    setIsDetecting(true);
    try {
      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            const { latitude, longitude } = position.coords;
            
            // Reverse geocoding simulation for Tashkent
            const location: Location = {
              lat: latitude,
              lng: longitude,
              address: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
              district: "Yunusabad District", // Default for demo
              city: "Tashkent"
            };
            
            setCurrentLocation(location);
            localStorage.setItem('userLocation', JSON.stringify(location));
            setIsDetecting(false);
            setIsDialogOpen(false);
          },
          (error) => {
            console.error('Location detection failed:', error);
            setIsDetecting(false);
          }
        );
      }
    } catch (error) {
      console.error('Geolocation not supported:', error);
      setIsDetecting(false);
    }
  };

  const selectDistrict = (district: DeliveryZone) => {
    const location: Location = {
      lat: 41.3111, // Tashkent coordinates
      lng: 69.2797,
      address: `${district.name}, Tashkent`,
      district: district.name,
      city: "Tashkent"
    };
    
    setCurrentLocation(location);
    localStorage.setItem('userLocation', JSON.stringify(location));
    setIsDialogOpen(false);
  };

  return (
    <>
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Button 
            variant="ghost" 
            size="sm" 
            className="flex items-center gap-2 text-sm hover:bg-blue-50 transition-colors"
          >
            <MapPin className="h-4 w-4 text-blue-600" />
            <span className="hidden sm:inline">
              {currentLocation ? currentLocation.district || currentLocation.address : 'Set delivery location'}
            </span>
            <ChevronDown className="h-3 w-3" />
          </Button>
        </DialogTrigger>
        
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-blue-600" />
              Select Delivery Location
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Button 
                onClick={detectCurrentLocation}
                disabled={isDetecting}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                <MapPin className="h-4 w-4 mr-2" />
                {isDetecting ? 'Detecting...' : 'Use current location'}
              </Button>
              
              <div className="relative">
                <Input
                  placeholder="Search address or district..."
                  value={searchAddress}
                  onChange={(e) => setSearchAddress(e.target.value)}
                  className="pl-10"
                />
                <MapPin className="h-4 w-4 absolute left-3 top-3 text-gray-400" />
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium text-sm text-gray-700">Popular areas in Tashkent:</h4>
              <div className="grid gap-2">
                {TASHKENT_DISTRICTS
                  .filter(district => 
                    !searchAddress || 
                    district.name.toLowerCase().includes(searchAddress.toLowerCase())
                  )
                  .map((district) => (
                    <button
                      key={district.name}
                      onClick={() => selectDistrict(district)}
                      className="flex items-center justify-between p-3 rounded-lg border hover:bg-blue-50 hover:border-blue-200 transition-colors text-left"
                    >
                      <div className="flex-1">
                        <div className="font-medium text-sm">{district.name}</div>
                        <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {district.deliveryTime}
                          </span>
                          <span className="flex items-center gap-1">
                            <Truck className="h-3 w-3" />
                            {(district.fee / 1000).toFixed(0)}k so'm
                          </span>
                        </div>
                      </div>
                      {district.isActive && (
                        <Badge variant="secondary" className="bg-green-100 text-green-700">
                          Available
                        </Badge>
                      )}
                    </button>
                  ))}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}