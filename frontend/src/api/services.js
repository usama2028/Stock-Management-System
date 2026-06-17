import api from "./axios";

export const authApi = {
  login: (data) => api.post("/user/logIn", data),
  register: (data) => api.post("/user/signup", data),
  logout: () => api.get("/user/logout"),
  getProfile: () => api.get("/user/"),
};

export const dashboardApi = {
  getStats: () => api.get("/dashboard/"),
};

export const productApi = {
  getAll: (params) => api.get("/product/", { params }),
  getById: (id) => api.get(`/product/${id}/`),
  create: (data) => api.post("/product/", data),
  update: (id, data) => api.patch(`/product/${id}/`, data),
  delete: (id) => api.delete(`/product/${id}/`),
};

export const stockApi = {
  getLogs: (params) => api.get("/stock/", { params }),
  addStock: (productId, data) => api.post(`/stock/${productId}/in`, data),
  removeStock: (productId, data) => api.post(`/stock/${productId}/out`, data),
};

export const customerApi = {
  getAll: () => api.get("/customer/"),
  getById: (id) => api.get(`/customer/${id}`),
  create: (data) => api.post("/customer/", data),
  update: (id, data) => api.put(`/customer/${id}`, data),
  delete: (id) => api.delete(`/customer/${id}`),
};

export const invoiceApi = {
  getAll: () => api.get("/invoice/"),
  getById: (id) => api.get(`/invoice/${id}`),
  create: (data) => api.post("/invoice/", data),
};
