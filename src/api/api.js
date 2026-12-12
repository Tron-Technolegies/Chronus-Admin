import axios from "axios";
import toast from "react-hot-toast";
import { clearAuthTokens } from "../utils/auth";

const API = axios.create({
  baseURL: "https://apiv2.chronosgallery.com/api/admin/",
});

// Attach JWT access token to every API request
API.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem("accessToken");

    if (accessToken) {
      if (config.headers && typeof config.headers.set === "function") {
        config.headers.set("Authorization", `Bearer ${accessToken}`);
      } else {
        config.headers = {
          ...config.headers,
          Authorization: `Bearer ${accessToken}`,
        };
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for handling 401 Unauthorized and 403 Forbidden
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response ? error.response.status : null;

    if (status === 401) {
      clearAuthTokens();
      if (typeof window !== "undefined" && !window.location.pathname.includes("/login")) {
        window.location.href = "/login";
      }
    } else if (status === 403) {
      const message =
        error.response?.data?.detail ||
        error.response?.data?.error ||
        error.response?.data?.message ||
        "You do not have permission to perform this action.";
      toast.error(message);
    }

    return Promise.reject(error);
  }
);

export const BASE_URL = "http://65.0.131.33/api/";

// GET products
export const getProducts = () => API.get("/products/");
export const getProductDetail = (id) => API.get(`/products/${id}/`);

// DELETE product
export const deleteProduct = (id) => API.delete(`/products/${id}/`);

// UPDATE product
export const updateProduct = (id, data) => API.put(`/products/${id}/`, data);

// --- Categories ---
export const getCategories = () => API.get("/view_categories/");
export const addCategory = (data) => API.post("/add_category/", data);
export const updateCategory = (id, data) => API.post(`/update_category/${id}/`, data);
export const deleteCategory = (id) => API.delete(`/delete_category/${id}/`);

// --- Brands ---
export const getBrands = () => API.get("/view_brands/");
export const addBrand = (data) => API.post("/add_brand/", data);
export const updateBrand = (id, data) => API.put(`/update_brand/${id}/`, data);
export const deleteBrand = (id) => API.delete(`/delete_brand/${id}/`);

export const getProductsView = (params) => API.get("/view_products/", { params });
export const addProduct = (data) =>
  API.post("/add_products/", data, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const updateProductNew = (id, data) =>
  API.post(`/update_product/${id}/`, data, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const deleteProductNew = (id) => API.delete(`/delete_product/${id}/`);

// --- SubCategories ---
export const getSubCategories = () => API.get("/subcategories/");
export const addSubCategory = (data) => API.post("/subcategories/create/", data);
export const updateSubCategory = (id, data) => API.put(`/subcategories/${id}/update/`, data);
export const deleteSubCategory = (id) => API.delete(`/subcategories/${id}/delete/`);
export const getFrames = () => API.get("/frames/");
export const getMaterials = () => API.get("/materials/");
export const addFrame = (data) =>
  API.post("/frames/create/", data, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const updateFrame = (id, data) =>
  API.post(`/frames/update/${id}/`, data, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const deleteFrame = (id) => API.delete(`/frames/delete/${id}/`);
export const addMaterial = (data) =>
  API.post("/materials/create/", data, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const updateMaterial = (id, data) =>
  API.put(`/materials/update/${id}/`, data, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const deleteMaterial = (id) => API.delete(`/materials/delete/${id}/`);

// --- Orders ---
export const getOrders = () => API.get("/view_orders/");
export const getOrderDetail = (id) => API.get(`/order_detail_api/${id}/`);
export const updateOrderStatus = (id, data) => API.post(`/update_order/${id}/`, data);
export const createShipment = (id) => API.post(`/orders/${id}/create-shipment/`);

// --- Coupons ---
export const getCoupons = () => API.get("/view_coupons/");
export const addCoupon = (data) => API.post("/add_coupon/", data);
export const updateCoupon = (id, data) => API.put(`/update_coupon/${id}/`, data);
export const deleteCoupon = (id) => API.delete(`/delete_coupon/${id}/`);

// --- Customers ---
export const getCustomers = (params) => API.get("/view_users/", { params });
export const deleteCustomer = (id) => API.delete(`/delete_users/${id}/`);

// --- Dashboard ---
export const getDashboardStats = () => API.get("/dashboard_stats/");

// --- Notifications ---
export const getNotifications = () => API.get("/notifications/");

// --- Suppliers ---
export const getSuppliers = () => API.get("/supplier_list/");
export const addSupplier = (data) => API.post("/add_supplier/", data);
export const updateSupplier = (id, data) => API.put(`/update_supplier/${id}/`, data);
export const deleteSupplier = (id) => API.delete(`/delete_supplier/${id}/`);

// --- Shipping Partners ---
export const getShippingPartners = () => API.get("/shipping-partners/");
export const addShippingPartner = (data) => API.post("/shipping-partners/create/", data);
export const getShippingPartner = (id) => API.get(`/shipping-partners/${id}/`);
export const updateShippingPartner = (id, data) => API.put(`/shipping-partners/${id}/update/`, data);
export const deleteShippingPartner = (id) => API.delete(`/shipping-partners/${id}/delete/`);
  

// --- DHL ---
export const getDhlMarkup = () => API.get("/dhl/markup/");
export const updateDhlMarkup = (markup) =>
  API.post("/dhl/markup/", { markup_percentage: markup });


// --- Local Delivery Requests ---
export const getLocalDeliveryRequests = () => API.get("/local-delivery/");
export const getLocalDeliveryRequest = (id) => API.get(`/local-delivery/${id}/`);
export const updateLocalDeliveryRequest = (id, data) =>
  API.patch(`/local-delivery/${id}/update/`, data);