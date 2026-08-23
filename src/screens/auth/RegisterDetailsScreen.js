import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
} from "react-native";
import * as authApi from "../../api/auth.api";
import { useAuth } from "../../context/AuthContext";

const VEHICLE_TYPES = ["bike", "auto", "cab_economy", "cab_premium"];

export default function RegisterDetailsScreen({ navigation }) {
  const { updateDriverProfile } = useAuth();
  const [name, setName] = useState("");
  const [vehicleType, setVehicleType] = useState("cab_economy");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");
  const [vehicleColor, setVehicleColor] = useState("");
  const [licenseUrl, setLicenseUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!name || !vehicleNumber || !licenseUrl) {
      Alert.alert("Required", "Naam, vehicle number aur license URL zaroori hai");
      return;
    }

    setLoading(true);
    try {
      const { data } = await authApi.registerDetails({
        name,
        vehicle: { type: vehicleType, number: vehicleNumber, model: vehicleModel, color: vehicleColor },
        documents: [{ type: "driving_license", url: licenseUrl }],
      });
      await updateDriverProfile({ verificationStatus: data.data.verificationStatus, name });
      Alert.alert("Submit Ho Gaya", "Aapki details admin verification ke liye chali gayi hain");
      navigation.navigate("VerificationPending");
    } catch (err) {
      Alert.alert("Error", err.response?.data?.message || "Kuch galat ho gaya");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Apni Details Bharo</Text>

      <Text style={styles.label}>Poora Naam</Text>
      <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Ram Kumar" placeholderTextColor="#999" />

      <Text style={styles.label}>Vehicle Type</Text>
      <View style={styles.chipRow}>
        {VEHICLE_TYPES.map((type) => (
          <TouchableOpacity
            key={type}
            style={[styles.chip, vehicleType === type && styles.chipSelected]}
            onPress={() => setVehicleType(type)}
          >
            <Text style={[styles.chipText, vehicleType === type && styles.chipTextSelected]}>{type}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Vehicle Number</Text>
      <TextInput
        style={styles.input}
        value={vehicleNumber}
        onChangeText={setVehicleNumber}
        placeholder="UP53AB1234"
        placeholderTextColor="#999"
        autoCapitalize="characters"
      />

      <Text style={styles.label}>Model</Text>
      <TextInput style={styles.input} value={vehicleModel} onChangeText={setVehicleModel} placeholder="Swift" placeholderTextColor="#999" />

      <Text style={styles.label}>Color</Text>
      <TextInput style={styles.input} value={vehicleColor} onChangeText={setVehicleColor} placeholder="White" placeholderTextColor="#999" />

      <Text style={styles.label}>Driving License URL</Text>
      <TextInput
        style={styles.input}
        value={licenseUrl}
        onChangeText={setLicenseUrl}
        placeholder="https://..."
        placeholderTextColor="#999"
        autoCapitalize="none"
      />
      <Text style={styles.hint}>
        (Abhi ke liye seedha URL daalo - agle step me photo upload (Cloudinary) add karenge)
      </Text>

      <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Submit Karo</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, backgroundColor: "#fff", flexGrow: 1 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20, color: "#1a1a1a" },
  label: { fontSize: 14, fontWeight: "600", color: "#333", marginTop: 12, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 8, padding: 12, fontSize: 15, color: "#1a1a1a" },
  hint: { fontSize: 12, color: "#999", marginTop: 4 },
  chipRow: { flexDirection: "row", flexWrap: "wrap" },
  chip: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginRight: 8,
    marginBottom: 8,
  },
  chipSelected: { backgroundColor: "#3399cc", borderColor: "#3399cc" },
  chipText: { color: "#333", fontSize: 13 },
  chipTextSelected: { color: "#fff" },
  button: { backgroundColor: "#3399cc", borderRadius: 8, padding: 16, alignItems: "center", marginTop: 24 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
