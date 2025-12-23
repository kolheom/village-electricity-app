import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import api from "../services/api";

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const [districts, setDistricts] = useState([]);
  const [talukas, setTalukas] = useState([]);
  const [villages, setVillages] = useState([]);

  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedTaluka, setSelectedTaluka] = useState("");
  const [selectedVillage, setSelectedVillage] = useState("");

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    fetchDistricts();
  }, []);

  const fetchDistricts = async () => {
    try {
      const res = await api.get("/location/districts");
      setDistricts(res.data);
      if (res.data.length > 0) {
        const firstId = res.data[0].id.toString();
        setSelectedDistrict(firstId);
        fetchTalukas(firstId);
      } else {
        setInitialLoading(false);
      }
    } catch (error) {
      console.error("Error fetching districts:", error);
      Alert.alert("Error", "Failed to load districts");
      setInitialLoading(false);
    }
  };

  const fetchTalukas = async (districtId) => {
    try {
      const res = await api.get(`/location/talukas/${districtId}`);
      setTalukas(res.data);
      setVillages([]);
      setSelectedTaluka("");
      setSelectedVillage("");

      if (res.data.length > 0) {
        const firstTalukaId = res.data[0].id.toString();
        setSelectedTaluka(firstTalukaId);
        fetchVillages(firstTalukaId);
      } else {
        setInitialLoading(false);
      }
    } catch (error) {
      console.error("Error fetching talukas:", error);
      Alert.alert("Error", "Failed to load talukas");
      setInitialLoading(false);
    }
  };

  const fetchVillages = async (talukaId) => {
    try {
      const res = await api.get(`/location/villages/${talukaId}`);
      setVillages(res.data);
      setSelectedVillage(res.data.length > 0 ? res.data[0].id.toString() : "");
    } catch (error) {
      console.error("Error fetching villages:", error);
      Alert.alert("Error", "Failed to load villages");
    } finally {
      setInitialLoading(false);
    }
  };

  const handleRegister = async () => {
    if (
      !name ||
      !phone ||
      !password ||
      !selectedDistrict ||
      !selectedTaluka ||
      !selectedVillage
    ) {
      return Alert.alert("Error", "All fields and location are required");
    }

    setLoading(true);

    try {
      const res = await api.post("/auth/register-villager", {
        name,
        phone,
        password,
        districtId: Number(selectedDistrict),
        talukaId: Number(selectedTaluka),
        villageId: Number(selectedVillage),
      });

      const { token, user } = res.data;

      // store minimal user info for ReportIssue screen (includes villageId)
      const storedUser = {
        id: user.id,
        name: user.name,
        role: user.role,
        districtId: user.districtId,
        talukaId: user.talukaId,
        villageId: user.villageId,
      };

      await AsyncStorage.setItem("user", JSON.stringify(storedUser));
      await AsyncStorage.setItem("token", token);

      Alert.alert("Success", "Registration successful", [
        { text: "OK", onPress: () => navigation.replace("Login") },
      ]);
    } catch (err) {
      const status = err.response?.status;
      const msg = err.response?.data?.message;

      if (status === 409 || msg === "User already exists") {
        Alert.alert(
          "Account exists",
          "This phone number is already registered. Please login instead."
        );
      } else {
        Alert.alert("Registration Failed", msg || "Server error");
      }
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <Text style={styles.title}>Create Account</Text>

      <TextInput
        placeholder="Full Name"
        value={name}
        onChangeText={setName}
        style={styles.input}
        autoCapitalize="words"
      />

      <TextInput
        placeholder="Phone Number"
        keyboardType="phone-pad"
        value={phone}
        onChangeText={setPhone}
        style={styles.input}
      />

      <TextInput
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        style={styles.input}
        autoCapitalize="none"
      />

      <Text style={styles.label}>District</Text>
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={selectedDistrict}
          onValueChange={(value) => {
            setSelectedDistrict(value);
            fetchTalukas(value);
          }}
          style={styles.picker}
        >
          {districts.map((d) => (
            <Picker.Item
              key={d.id}
              label={d.name}
              value={d.id.toString()}
            />
          ))}
        </Picker>
      </View>

      <Text style={styles.label}>Taluka</Text>
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={selectedTaluka}
          onValueChange={(value) => {
            setSelectedTaluka(value);
            fetchVillages(value);
          }}
          style={styles.picker}
          enabled={talukas.length > 0}
        >
          {talukas.map((t) => (
            <Picker.Item
              key={t.id}
              label={t.name}
              value={t.id.toString()}
            />
          ))}
        </Picker>
      </View>

      <Text style={styles.label}>Village</Text>
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={selectedVillage}
          onValueChange={(value) => setSelectedVillage(value)}
          style={styles.picker}
          enabled={villages.length > 0}
        >
          {villages.map((v) => (
            <Picker.Item
              key={v.id}
              label={v.name}
              value={v.id.toString()}
            />
          ))}
        </Picker>
      </View>

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleRegister}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Register</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("Login")}>
        <Text style={styles.link}>
          Already have an account?{" "}
          <Text style={styles.linkBold}>Login</Text>
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f1f5f9",
  },
  contentContainer: {
    justifyContent: "center",
    padding: 24,
    paddingTop: 60,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f1f5f9",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#64748b",
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    color: "#1e293b",
    marginBottom: 30,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#475569",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#cbd5e1",
  },
  pickerContainer: {
    backgroundColor: "#fff",
    borderRadius: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#cbd5e1",
  },
  picker: {
    height: 50,
  },
  button: {
    backgroundColor: "#16a34a",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  buttonDisabled: {
    backgroundColor: "#94a3b8",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  link: {
    marginTop: 18,
    textAlign: "center",
    color: "#475569",
  },
  linkBold: {
    color: "#2563eb",
    fontWeight: "bold",
  },
});
