import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from "react-native";
import * as authApi from "../../api/auth.api";

export default function LoginScreen({ navigation }) {
  const [identifier, setIdentifier] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async () => {
    if (!identifier.trim()) {
      Alert.alert("Required", "Mobile number ya email daalo");
      return;
    }

    setLoading(true);
    try {
      await authApi.sendOtp(identifier.trim());
      navigation.navigate("Otp", { identifier: identifier.trim() });
    } catch (err) {
      Alert.alert("Error", err.response?.data?.message || "Kuch galat ho gaya, dobara try karo");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>SafarKart Driver</Text>
      <Text style={styles.subtitle}>Apna mobile number ya email daalo</Text>

      <TextInput
        style={styles.input}
        placeholder="9876543210"
        placeholderTextColor="#999"
        value={identifier}
        onChangeText={setIdentifier}
        autoCapitalize="none"
      />

      <TouchableOpacity style={styles.button} onPress={handleSendOtp} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>OTP Bhejo</Text>}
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
    fontSize: 16,
    marginBottom: 16,
    color: "#1a1a1a",
  },
  button: { backgroundColor: "#3399cc", borderRadius: 8, padding: 16, alignItems: "center" },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
