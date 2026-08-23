import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useAuth } from "../../context/AuthContext";

// NOTE: Yeh abhi placeholder hai. Agle step me isme:
// - Online/Offline toggle (Socket.io connect/disconnect)
// - Live location update (expo-location)
// - Incoming ride request modal (accept/decline, 1-min countdown)
// sab add karenge.
export default function HomeScreen() {
  const { driver, signOut } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome, {driver?.name || "Driver"}!</Text>
      <Text style={styles.subtitle}>
        Aapka account approved hai. Online/Offline toggle aur ride requests agle step me yahan aayenge.
      </Text>

      <TouchableOpacity style={styles.logoutButton} onPress={signOut}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24, backgroundColor: "#fff" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 12, color: "#1a1a1a" },
  subtitle: { fontSize: 14, color: "#666", textAlign: "center", marginBottom: 24 },
  logoutButton: { marginTop: 20 },
  logoutText: { color: "#e74c3c", fontSize: 14 },
});
