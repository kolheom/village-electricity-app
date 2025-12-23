import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
  TextInput,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import api from "../services/api";

export default function ProfileScreen({ onLogout }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState(false);
  const [formName, setFormName] = useState("");
  const [formPhone, setFormPhone] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return;
      }

      const res = await api.get("/users/me");
      const profile = res.data;

      setUser(profile);
      setFormName(profile.name || "");
      setFormPhone(profile.phone || "");
      await AsyncStorage.setItem("user", JSON.stringify(profile));
    } catch (error) {
      console.error("Error loading profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!formName.trim() || !formPhone.trim()) {
      return Alert.alert("Error", "Name and phone are required");
    }

    try {
      const res = await api.put("/users/me", {
        name: formName.trim(),
        phone: formPhone.trim(),
      });

      setUser(res.data);
      await AsyncStorage.setItem("user", JSON.stringify(res.data));
      setEditing(false);
      Alert.alert("Success", "Profile updated");
    } catch (error) {
      console.error("Update profile error:", error);
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to update profile"
      );
    }
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          try {
            await AsyncStorage.removeItem("token");
            await AsyncStorage.removeItem("user");
          } catch (e) {}
          if (onLogout) onLogout();
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="person-circle" size={40} color="#fff" />
        <Text style={styles.headerTitle}>Profile</Text>
        <Text style={styles.headerSubtitle}>
          {user?.role ? `${user.role} account` : "Your account details"}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          {user ? (
            <>
              {/* Name */}
              <View style={styles.infoRow}>
                <Text style={styles.label}>Name</Text>
                {editing ? (
                  <TextInput
                    style={styles.input}
                    value={formName}
                    onChangeText={setFormName}
                  />
                ) : (
                  <Text style={styles.value}>{user.name}</Text>
                )}
              </View>

              {/* Phone */}
              <View style={styles.infoRow}>
                <Text style={styles.label}>Phone</Text>
                {editing ? (
                  <TextInput
                    style={styles.input}
                    keyboardType="phone-pad"
                    value={formPhone}
                    onChangeText={setFormPhone}
                  />
                ) : (
                  <Text style={styles.value}>{user.phone}</Text>
                )}
              </View>

              {/* Role */}
              <View style={styles.infoRow}>
                <Text style={styles.label}>Role</Text>
                <Text style={styles.value}>{user.role}</Text>
              </View>

              {/* Location (district/taluka/village) */}
              {user.location && (
                <>
                  <View style={styles.infoRow}>
                    <Text style={styles.label}>District</Text>
                    <Text style={styles.value}>
                      {user.location.district?.name ||
                        user.location.district}
                    </Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.label}>Taluka</Text>
                    <Text style={styles.value}>
                      {user.location.taluka?.name || user.location.taluka}
                    </Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.label}>Village</Text>
                    <Text style={styles.value}>
                      {user.location.village?.name || user.location.village}
                    </Text>
                  </View>
                </>
              )}

              {/* Edit / Save button */}
              <TouchableOpacity
                style={styles.editButton}
                onPress={editing ? handleSave : () => setEditing(true)}
              >
                <Text style={styles.editText}>
                  {editing ? "Save Changes" : "Edit Profile"}
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <Text style={styles.value}>No user data found</Text>
          )}
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#fff" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f1f5f9",
  },
  header: {
    padding: 24,
    paddingTop: 50,
    backgroundColor: "#2563eb",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    marginTop: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#dbeafe",
    marginTop: 2,
  },
  content: {
    padding: 20,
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
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  label: {
    fontSize: 15,
    color: "#64748b",
    fontWeight: "600",
  },
  value: {
    fontSize: 15,
    color: "#1e293b",
    fontWeight: "500",
    maxWidth: "60%",
    textAlign: "right",
  },
  input: {
    minWidth: 160,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    fontSize: 14,
    color: "#1e293b",
    textAlign: "right",
  },
  editButton: {
    marginTop: 16,
    backgroundColor: "#2563eb",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  editText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  logoutButton: {
    marginTop: 20,
    backgroundColor: "#ef4444",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  logoutText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
