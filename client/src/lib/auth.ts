import { apiRequest } from "./queryClient";

export const authApi = {
  async login(email: string, password: string) {
    const response = await apiRequest("POST", "/api/auth/login", { email, password });
    return response.json();
  },

  async register(userData: any) {
    const response = await apiRequest("POST", "/api/auth/register", userData);
    return response.json();
  },

  async getMe() {
    const token = localStorage.getItem("token");
    const response = await fetch("/api/auth/me", {
      headers: {
        "Authorization": `Bearer ${token}`,
      },
    });
    
    if (!response.ok) {
      throw new Error("Failed to get user");
    }
    
    return response.json();
  },
};
