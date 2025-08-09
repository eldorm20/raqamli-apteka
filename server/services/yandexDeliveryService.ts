/**
 * Yandex Delivery Service for Uzbekistan
 * Integration with Yandex Delivery API for order fulfillment
 */

interface YandexDeliveryRequest {
  orderId: string;
  pickupAddress: {
    lat: number;
    lng: number;
    address: string;
    contact: string;
    phone: string;
  };
  deliveryAddress: {
    lat: number;
    lng: number;
    address: string;
    contact: string;
    phone: string;
  };
  items: Array<{
    name: string;
    quantity: number;
    weight?: number; // in grams
  }>;
  totalWeight?: number; // in grams
  totalCost: number; // in UZS
  comment?: string;
}

interface YandexDeliveryResponse {
  success: boolean;
  deliveryId?: string;
  trackingNumber?: string;
  estimatedDelivery?: string;
  deliveryCost?: number;
  error?: string;
}

interface YandexTrackingResponse {
  success: boolean;
  status?: 'created' | 'assigned' | 'pickup' | 'in_transit' | 'delivered' | 'cancelled';
  driverInfo?: {
    name: string;
    phone: string;
    location?: { lat: number; lng: number };
  };
  estimatedDelivery?: string;
  actualDelivery?: string;
  error?: string;
}

export class YandexDeliveryService {
  private static readonly YANDEX_BASE_URL = process.env.YANDEX_DELIVERY_BASE_URL || 'https://api.taxi.yandex.net/b2b/cargo/integration/v2';
  private static readonly API_TOKEN = process.env.YANDEX_DELIVERY_TOKEN;
  private static readonly CLIENT_ID = process.env.YANDEX_CLIENT_ID;

  /**
   * Create delivery order with Yandex
   */
  static async createDelivery(request: YandexDeliveryRequest): Promise<YandexDeliveryResponse> {
    try {
      if (!this.API_TOKEN || !this.CLIENT_ID) {
        throw new Error('Yandex Delivery credentials not configured');
      }

      // Calculate total weight if not provided
      const totalWeight = request.totalWeight || request.items.reduce((sum, item) => {
        return sum + (item.weight || 100) * item.quantity; // Default 100g per item
      }, 0);

      const deliveryData = {
        emergency_contact: {
          name: request.pickupAddress.contact,
          phone: request.pickupAddress.phone
        },
        route_points: [
          {
            id: 1,
            address: {
              fullname: request.pickupAddress.address,
              coordinates: [request.pickupAddress.lng, request.pickupAddress.lat]
            },
            contact: {
              name: request.pickupAddress.contact,
              phone: request.pickupAddress.phone
            },
            type: "source",
            visit_order: 1
          },
          {
            id: 2,
            address: {
              fullname: request.deliveryAddress.address,
              coordinates: [request.deliveryAddress.lng, request.deliveryAddress.lat]
            },
            contact: {
              name: request.deliveryAddress.contact,
              phone: request.deliveryAddress.phone
            },
            type: "destination",
            visit_order: 2
          }
        ],
        items: request.items.map((item, index) => ({
          id: index + 1,
          name: item.name,
          quantity: item.quantity,
          weight: (item.weight || 100) / 1000 // Convert to kg
        })),
        requirements: {
          cargo_type: "medical_supplies",
          cargo_options: ["thermobag"] // For medical items
        },
        comment: request.comment || `Pharmacy order #${request.orderId}`,
        optional_return: false,
        skip_door_to_door: false,
        client_requirements: {
          taxi_class: "express"
        }
      };

      const response = await fetch(`${this.YANDEX_BASE_URL}/claims/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.API_TOKEN}`,
          'Accept-Language': 'uz'
        },
        body: JSON.stringify(deliveryData)
      });

      const data = await response.json();

      if (response.ok && data.id) {
        // Get delivery estimate
        const estimate = await this.getDeliveryEstimate(request);
        
        return {
          success: true,
          deliveryId: data.id,
          trackingNumber: data.id,
          estimatedDelivery: data.eta || estimate.estimatedDelivery,
          deliveryCost: estimate.deliveryCost
        };
      } else {
        return {
          success: false,
          error: data.message || 'Failed to create Yandex delivery'
        };
      }
    } catch (error) {
      console.error('Yandex delivery creation error:', error);
      return {
        success: false,
        error: 'Failed to create delivery order'
      };
    }
  }

  /**
   * Get delivery cost estimate
   */
  static async getDeliveryEstimate(request: YandexDeliveryRequest): Promise<YandexDeliveryResponse> {
    try {
      const estimateData = {
        route_points: [
          {
            coordinates: [request.pickupAddress.lng, request.pickupAddress.lat]
          },
          {
            coordinates: [request.deliveryAddress.lng, request.deliveryAddress.lat]
          }
        ],
        requirements: {
          cargo_type: "medical_supplies"
        }
      };

      const response = await fetch(`${this.YANDEX_BASE_URL}/check-price`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.API_TOKEN}`
        },
        body: JSON.stringify(estimateData)
      });

      const data = await response.json();

      if (response.ok) {
        // Convert price from Russian rubles to UZS (approximate rate)
        const deliveryCostUZS = Math.round((data.price || 15000) * 140); // Approximate RUB to UZS
        
        return {
          success: true,
          deliveryCost: deliveryCostUZS,
          estimatedDelivery: data.eta || '30-45 minutes'
        };
      } else {
        return {
          success: false,
          error: 'Failed to get delivery estimate'
        };
      }
    } catch (error) {
      console.error('Yandex delivery estimate error:', error);
      return {
        success: false,
        error: 'Failed to estimate delivery cost',
        deliveryCost: 15000 // Default fallback cost
      };
    }
  }

  /**
   * Track delivery status
   */
  static async trackDelivery(deliveryId: string): Promise<YandexTrackingResponse> {
    try {
      const response = await fetch(`${this.YANDEX_BASE_URL}/claims/info?claim_id=${deliveryId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.API_TOKEN}`,
          'Accept-Language': 'uz'
        }
      });

      const data = await response.json();

      if (response.ok) {
        // Map Yandex status to our status
        let status: 'created' | 'assigned' | 'pickup' | 'in_transit' | 'delivered' | 'cancelled' = 'created';
        
        switch (data.status) {
          case 'new':
          case 'estimating':
          case 'estimating_failed':
            status = 'created';
            break;
          case 'ready_for_approval':
          case 'accepted':
            status = 'assigned';
            break;
          case 'performer_lookup':
          case 'performer_draft':
          case 'performer_found':
            status = 'assigned';
            break;
          case 'pickup_arrived':
          case 'ready_for_pickup_confirmation':
            status = 'pickup';
            break;
          case 'pickuped':
          case 'delivery_arrived':
            status = 'in_transit';
            break;
          case 'delivered':
          case 'delivered_finish':
            status = 'delivered';
            break;
          case 'cancelled':
          case 'failed':
            status = 'cancelled';
            break;
        }

        const driverInfo = data.performer_info ? {
          name: data.performer_info.name || 'Driver',
          phone: data.performer_info.phone || '',
          location: data.performer_info.position ? {
            lat: data.performer_info.position[1],
            lng: data.performer_info.position[0]
          } : undefined
        } : undefined;

        return {
          success: true,
          status,
          driverInfo,
          estimatedDelivery: data.eta,
          actualDelivery: status === 'delivered' ? data.updated_ts : undefined
        };
      } else {
        return {
          success: false,
          error: data.message || 'Failed to track delivery'
        };
      }
    } catch (error) {
      console.error('Yandex delivery tracking error:', error);
      return {
        success: false,
        error: 'Failed to track delivery'
      };
    }
  }

  /**
   * Cancel delivery
   */
  static async cancelDelivery(deliveryId: string, reason: string = 'Customer cancellation'): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`${this.YANDEX_BASE_URL}/claims/cancel`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.API_TOKEN}`
        },
        body: JSON.stringify({
          claim_id: deliveryId,
          cancel_state: 'free',
          reason: reason
        })
      });

      const data = await response.json();

      if (response.ok) {
        return { success: true };
      } else {
        return {
          success: false,
          error: data.message || 'Failed to cancel delivery'
        };
      }
    } catch (error) {
      console.error('Yandex delivery cancellation error:', error);
      return {
        success: false,
        error: 'Failed to cancel delivery'
      };
    }
  }
}