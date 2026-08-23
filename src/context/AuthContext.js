import React, { createContext, useContext, useEffect, useState } from "react";
import * as SecureStore from "expo-secure-store";
import * as authApi from "../api/auth.api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [driver, setDriver] = useState(null); // { id, name, mobile, verificationStatus, verificationRemarks }
  const [accessToken, setAccessToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true); // app start pe stored session check karne ke liye

  useEffect(() => {
    loadStoredSession();
  }, []);

  const loadStoredSession = async () => {
    try {
      const token = await SecureStore.getItemAsync("driver_access_token");
      const driverJson = await SecureStore.getItemAsync("driver_profile");

      if (token && driverJson) {
        setAccessToken(token);
        setDriver(JSON.parse(driverJson));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const completeLogin = async ({ accessToken: token, refreshToken, driver: driverData }) => {
    await SecureStore.setItemAsync("driver_access_token", token);
    await SecureStore.setItemAsync("driver_refresh_token", refreshToken);
    await SecureStore.setItemAsync("driver_profile", JSON.stringify(driverData));
    setAccessToken(token);
    setDriver(driverData);
  };

  // Verification status change hone par (jaise details submit karne ke baad,
  // ya admin approve karne ke baad refresh karne pe) profile update karne ke liye
  const updateDriverProfile = async (partialUpdate) => {
    const updated = { ...driver, ...partialUpdate };
    setDriver(updated);
    await SecureStore.setItemAsync("driver_profile", JSON.stringify(updated));
  };

  const signOut = async () => {
    try {
      const refreshToken = await SecureStore.getItemAsync("driver_refresh_token");
      if (refreshToken) await authApi.logoutRequest(refreshToken);
    } catch (err) {
      // logout API fail bhi ho jaye to bhi local session clear kar do
    }
    await SecureStore.deleteItemAsync("driver_access_token");
    await SecureStore.deleteItemAsync("driver_refresh_token");
    await SecureStore.deleteItemAsync("driver_profile");
    setAccessToken(null);
    setDriver(null);
  };

  return (
    <AuthContext.Provider
      value={{ driver, accessToken, isLoading, completeLogin, updateDriverProfile, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
