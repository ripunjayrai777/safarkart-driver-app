import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from "react-native";
import * as authApi from "../../api/auth.api";
import { useAuth } from "../../context/AuthContext";

export default function OtpScreen({ route }) {
  const { identifier } = route.params;
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const { completeLogin } = useAuth();

  const handleVerify = async () => {
    if (otp.length < 4) {
      Alert.alert("Required", "Sahi OTP daalo");
      return;
    }

    setLoading(true);
    try {
      const { data } = await authApi.verifyOtp(identifier, otp);
      const { accessToken, refreshToken, driver } = data.data;
      await completeLogin({ accessToken, refreshToken, driver });
      // Navigation ki zaroorat nahi - RootNavigator khud driver.verificationStatus
      // dekh kar sahi screen (RegisterDetails / VerificationPending / Home) dikha dega
    } catch (err) {
      Alert.alert("Error", err.response?.data?.message || "OTP galat hai");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>OTP Daalo</Text>
      <Text style={styles.subtitle}>{identifier} pe bheja gaya hai</Text>

      <TextInput
        style={styles.input}
        placeholder="123456"
        placeholderTextColor="#999"
        value={otp}
        onChangeText={setOtp}
        keyboardType="number-pad"
        maxLength={6}
      />

      <TouchableOpacity style={styles.button} onPress={handleVerify} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Verify Karo</Text>}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: "#fff" },
  title: { fontSize: 28, fontWeight: "bold", marginBottom: 8, color: "#1a1a1a" },
  subtitle: { fontSize: 15, color: "#666", marginBottom: 24 },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 14,
    fontSize: 24,
    marginBottom: 16,
    textAlign: "center",
    letterSpacing: 8,
    color: "#1a1a1a",
  },
  button: { backgroundColor: "#3399cc", borderRadius: 8, padding: 16, alignItems: "center" },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
