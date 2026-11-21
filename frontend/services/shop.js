import { api } from "./client";

// Builds "?a=1&b=2", leaving out empty values
function query(params = {}) {
  const clean = Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== ""
    )
  );
  const text = new URLSearchParams(clean).toString();
  return text ? `?${text}` : "";
}

// Products (reading is public; writing is merchant only)
export const getProducts = (params) => api(`/products${query(params)}`); // { sortBy, order, type }
export const getProduct = (id) => api(`/products/${id}`);
export const addProduct = (data) => api("/products", { method: "POST", body: data });
export const updateProduct = (id, data) =>
  api(`/products/${id}`, { method: "PUT", body: data });
export const deleteProduct = (id) => api(`/products/${id}`, { method: "DELETE" });

// Cart (customer). Every call returns { items, itemCount, totalQuantity, total }
export const getCart = () => api("/cart");
export const addToCart = (productId, quantity = 1) =>
  api("/cart", { method: "POST", body: { productId, quantity } });
export const updateCartItem = (productId, quantity) =>
  api(`/cart/${productId}`, { method: "PATCH", body: { quantity } });
export const removeCartItem = (productId) =>
  api(`/cart/${productId}`, { method: "DELETE" });

// Customer orders
export const checkout = () => api("/orders", { method: "POST" });
export const getMyOrders = () => api("/orders/mine");
export const cancelOrder = (id) => api(`/orders/${id}/cancel`, { method: "PATCH" });

// Merchant orders
export const getAllOrders = (status) => api(`/orders/all${query({ status })}`);
export const setOrderStatus = (id, status) =>
  api(`/orders/${id}/status`, { method: "PATCH", body: { status } }); // 1 confirm, 2 cancel

// Merchant users. getUsers returns { totalCustomers, totalMerchants, users }
export const getUsers = () => api("/users");
export const promoteUser = (id) => api(`/users/${id}/promote`, { method: "PATCH" });

// Merchant sales report (needs reportRoutes on the backend)
export const getSalesReport = (from, to) => api(`/reports/sales${query({ from, to })}`);