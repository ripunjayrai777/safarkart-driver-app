import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ActivityIndicator, View } from "react-native";
import { useAuth } from "../context/AuthContext";

import LoginScreen from "../screens/auth/LoginScreen";
import OtpScreen from "../screens/auth/OtpScreen";
import RegisterDetailsScreen from "../screens/auth/RegisterDetailsScreen";
import VerificationPendingScreen from "../screens/auth/VerificationPendingScreen";
import HomeScreen from "../screens/home/HomeScreen";

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  const { driver, accessToken, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#3399cc" />
      </View>
    );
  }

  // Login hi nahi hua
  if (!accessToken || !driver) {
    return (
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Otp" component={OtpScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    );
  }

  // Login ho gaya, lekin admin approval baaki hai
  if (driver.verificationStatus !== "approved") {
    // pehli baar (documents submit hi nahi kiye) -> RegisterDetails se shuru
    // review/reject ho chuka -> status screen se shuru
    const initialRoute = driver.verificationStatus === "pending" ? "RegisterDetails" : "VerificationPending";

    return (
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName={initialRoute}>
          <Stack.Screen name="RegisterDetails" component={RegisterDetailsScreen} />
          <Stack.Screen name="VerificationPending" component={VerificationPendingScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    );
  }

  // Approved - main app
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Home" component={HomeScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
