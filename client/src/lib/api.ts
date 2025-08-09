import { apiRequest } from "./queryClient";

const getAuthHeaders = (): HeadersInit => {
  const token = localStorage.getItem("token");
  if (token) {
    return { "Authorization": `Bearer ${token}` };
  }
  return {};
};

export const api = {
  // Pharmacies
  async getPharmacies() {
    const response = await fetch("/api/pharmacies");
    if (!response.ok) throw new Error("Failed to fetch pharmacies");
    return response.json();
  },

  async getPharmacy(id: string) {
    const response = await fetch(`/api/pharmacies/${id}`);
    if (!response.ok) throw new Error("Failed to fetch pharmacy");
    return response.json();
  },

  // Medicines
  async getMedicines(params?: { pharmacyId?: string; category?: string; search?: string }) {
    const searchParams = new URLSearchParams();
    if (params?.pharmacyId) searchParams.set("pharmacyId", params.pharmacyId);
    if (params?.category) searchParams.set("category", params.category);
    if (params?.search) searchParams.set("search", params.search);

    const response = await fetch(`/api/medicines?${searchParams}`);
    if (!response.ok) throw new Error("Failed to fetch medicines");
    return response.json();
  },

  async getMedicine(id: string) {
    const response = await fetch(`/api/medicines/${id}`);
    if (!response.ok) throw new Error("Failed to fetch medicine");
    return response.json();
  },

  // Orders
  async getOrders() {
    const response = await fetch("/api/orders", {
      headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch orders");
    return response.json();
  },

  async getOrder(id: string) {
    const response = await fetch(`/api/orders/${id}`, {
      headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch order");
    return response.json();
  },

  async createOrder(orderData: any) {
    const response = await apiRequest("POST", "/api/orders", orderData);
    return response.json();
  },

  // Reviews
  async getReviews(pharmacyId: string) {
    const response = await fetch(`/api/pharmacies/${pharmacyId}/reviews`);
    if (!response.ok) throw new Error("Failed to fetch reviews");
    return response.json();
  },

  async createReview(reviewData: any) {
    const response = await apiRequest("POST", "/api/reviews", reviewData);
    return response.json();
  },

  // Payments
  async processPayment(method: "click" | "payme", orderId: string, amount: number) {
    const response = await apiRequest("POST", `/api/payments/${method}`, {
      orderId,
      amount,
    });
    return response.json();
  },
};
