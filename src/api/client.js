import axios from "axios";
import * as SecureStore from "expo-secure-store";
import { API_BASE_URL } from "../config/env";

// Ek hi axios instance poori app me use hoga - taaki token attach karna
// aur refresh karna ek hi jagah se manage ho.
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // Render free tier cold-start slow ho sakta hai, isliye zyada timeout
});

// Har request ke saath access token attach karo (agar hai to)
apiClient.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("driver_access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 401 aane par access token expire ho chuka hai - refresh token se naya lo
// aur original request dobara try karo. Ek time me sirf ek hi refresh chale
// isliye isRefreshing flag use kiya hai (warna parallel requests sab
// apna-apna refresh call kar denge).
let isRefreshing = false;
let pendingQueue = [];

const processQueue = (error, token = null) => {
  pendingQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token)));
  pendingQueue = [];
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry && originalRequest.url !== "/driver/auth/refresh-token") {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = await SecureStore.getItemAsync("driver_refresh_token");
        const { data } = await axios.post(`${API_BASE_URL}/driver/auth/refresh-token`, {
          refreshToken,
        });

        const newAccessToken = data.data.accessToken;
        const newRefreshToken = data.data.refreshToken;

        await SecureStore.setItemAsync("driver_access_token", newAccessToken);
        await SecureStore.setItemAsync("driver_refresh_token", newRefreshToken);

        processQueue(null, newAccessToken);
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        // Refresh bhi fail - session khatam, local tokens clear kar do
        // (AuthContext ka isLoading/accessToken state UI ko login pe le jayega)
        await SecureStore.deleteItemAsync("driver_access_token");
        await SecureStore.deleteItemAsync("driver_refresh_token");
        await SecureStore.deleteItemAsync("driver_profile");
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
