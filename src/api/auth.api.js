import apiClient from "./client";

export const sendOtp = (identifier) => apiClient.post("/driver/auth/send-otp", { identifier });

export const verifyOtp = (identifier, otp) =>
  apiClient.post("/driver/auth/verify-otp", { identifier, otp });

export const registerDetails = (payload) => apiClient.post("/driver/auth/register-details", payload);

export const getVerificationStatus = () => apiClient.get("/driver/auth/verification-status");

export const logoutRequest = (refreshToken) => apiClient.post("/driver/auth/logout", { refreshToken });
