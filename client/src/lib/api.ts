import { apiRequest } from "./queryClient";

// Service API calls
export const servicesApi = {
  getAll: () => fetch("/api/services").then(res => res.json()),
  getById: (id: string) => fetch(`/api/services/${id}`).then(res => res.json()),
  search: (query: string, category?: string) => {
    const params = new URLSearchParams();
    if (query) params.append("search", query);
    if (category) params.append("category", category);
    return fetch(`/api/services?${params}`).then(res => res.json());
  },
};

// Order API calls
export const ordersApi = {
  getAll: () => fetch("/api/orders").then(res => res.json()),
  create: (orderData: any) => apiRequest("POST", "/api/orders", orderData),
};

// Notification API calls
export const notificationsApi = {
  getAll: () => fetch("/api/notifications").then(res => res.json()),
  markAsRead: (id: string) => apiRequest("PATCH", `/api/notifications/${id}/read`),
};

// Balance API calls
export const balanceApi = {
  getTransactions: () => fetch("/api/balance/transactions").then(res => res.json()),
  topUp: (amount: string) => apiRequest("POST", "/api/balance/topup", { amount }),
};

// Admin API calls
export const adminApi = {
  getStats: () => fetch("/api/admin/stats").then(res => res.json()),
  getOrders: () => fetch("/api/admin/orders").then(res => res.json()),
  updateOrderStatus: (orderId: string, status: string) => 
    apiRequest("PATCH", `/api/admin/orders/${orderId}/status`, { status }),
  createService: (serviceData: any) => apiRequest("POST", "/api/admin/services", serviceData),
  updateService: (id: string, serviceData: any) => 
    apiRequest("PATCH", `/api/admin/services/${id}`, serviceData),
  deleteService: (id: string) => apiRequest("DELETE", `/api/admin/services/${id}`),
};

// Auth API calls
export const authApi = {
  getUser: () => fetch("/api/auth/user").then(res => res.json()),
};

// Moogold API calls
export const moogoldApi = {
  getServices: () => fetch("/api/provider/get-services").then(res => res.json()),
  placeOrder: (orderData: any) => apiRequest("POST", "/api/provider/place-order", orderData),
  getOrderStatus: (orderId: string) => 
    fetch(`/api/provider/order-status/${orderId}`).then(res => res.json()),
};
