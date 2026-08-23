import React, { useCallback, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, RefreshControl, ScrollView } from "react-native";
import * as authApi from "../../api/auth.api";
import { useAuth } from "../../context/AuthContext";

const STATUS_INFO = {
  pending: { text: "Documents Submit Karo", color: "#999" },
  under_review: { text: "Review Ho Raha Hai", color: "#e6a817" },
  approved: { text: "Approved!", color: "#2ecc71" },
  rejected: { text: "Reject Ho Gaya", color: "#e74c3c" },
};

export default function VerificationPendingScreen({ navigation }) {
  const { driver, updateDriverProfile, signOut } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  const checkStatus = useCallback(async () => {
    setRefreshing(true);
    try {
      const { data } = await authApi.getVerificationStatus();
      await updateDriverProfile({
        verificationStatus: data.data.verificationStatus,
        verificationRemarks: data.data.verificationRemarks,
      });
    } catch (err) {
      // silently fail - user pull-to-refresh se dobara try kar sakta hai
    } finally {
      setRefreshing(false);
    }
  }, []);

  const statusInfo = STATUS_INFO[driver?.verificationStatus] || STATUS_INFO.pending;

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={checkStatus} />}
    >
      <View style={[styles.badge, { backgroundColor: statusInfo.color }]}>
        <Text style={styles.badgeText}>{statusInfo.text}</Text>
      </View>

      {driver?.verificationStatus === "under_review" && (
        <Text style={styles.message}>
          Aapke documents admin ke paas review ke liye gaye hain. Neeche kheech kar (pull to refresh)
          status check kar sakte ho.
        </Text>
      )}

      {driver?.verificationStatus === "rejected" && (
        <View>
          <Text style={styles.message}>
            Reason: {driver?.verificationRemarks || "Koi reason nahi diya gaya"}
          </Text>
          <TouchableOpacity style={styles.button} onPress={() => navigation.navigate("RegisterDetails")}>
            <Text style={styles.buttonText}>Dubara Submit Karo</Text>
          </TouchableOpacity>
        </View>
      )}

      <TouchableOpacity style={styles.checkButton} onPress={checkStatus}>
        {refreshing ? <ActivityIndicator color="#3399cc" /> : <Text style={styles.checkButtonText}>Status Check Karo</Text>}
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutButton} onPress={signOut}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: "center", padding: 24, backgroundColor: "#fff" },
  badge: { alignSelf: "center", borderRadius: 20, paddingVertical: 10, paddingHorizontal: 20, marginBottom: 20 },
  badgeText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  message: { fontSize: 14, color: "#555", textAlign: "center", marginBottom: 20, lineHeight: 20 },
  button: { backgroundColor: "#3399cc", borderRadius: 8, padding: 14, alignItems: "center" },
  buttonText: { color: "#fff", fontSize: 15, fontWeight: "600" },
  checkButton: { borderWidth: 1, borderColor: "#3399cc", borderRadius: 8, padding: 14, alignItems: "center", marginTop: 20 },
  checkButtonText: { color: "#3399cc", fontSize: 15, fontWeight: "600" },
  logoutButton: { alignItems: "center", marginTop: 20 },
  logoutText: { color: "#e74c3c", fontSize: 14 },
});
