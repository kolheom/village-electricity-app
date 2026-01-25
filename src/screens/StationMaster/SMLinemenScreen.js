import React, { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
  Modal,
  TextInput,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import api from "../../services/api";

export default function SMLinemenScreen() {
  const [linemen, setLinemen] = useState([]);
  const [villages, setVillages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Add Lineman Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [selectedVillages, setSelectedVillages] = useState([]);
  const [adding, setAdding] = useState(false);

  // Assign Villages Modal
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedLineman, setSelectedLineman] = useState(null);
  const [assignVillages, setAssignVillages] = useState([]);

  useEffect(() => {
    fetchLinemen();
    fetchVillages();
  }, []);

  const fetchLinemen = async () => {
    try {
      setLoading(true);
      const response = await api.get("/linemen");
      setLinemen(response.data.linemen || []);
    } catch (error) {
      console.error("Fetch linemen error:", error);
      Alert.alert("Error", "Failed to load linemen");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchVillages = async () => {
  try {
    const response = await api.get("/location/villages/my");
    setVillages(response.data || []);
  } catch (error) {
    console.error("Fetch villages error:", error);
    console.error("Response:", error.response?.data);
    Alert.alert("Error", "Failed to load villages");
  }
};

  const onRefresh = () => {
    setRefreshing(true);
    fetchLinemen();
  };

  const toggleVillageSelection = (villageId) => {
    if (selectedVillages.includes(villageId)) {
      setSelectedVillages(selectedVillages.filter((id) => id !== villageId));
    } else {
      setSelectedVillages([...selectedVillages, villageId]);
    }
  };

  const addLineman = async () => {
    if (!name || !phone || !password) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }

    if (phone.length !== 10) {
      Alert.alert("Error", "Phone number must be 10 digits");
      return;
    }

    if (selectedVillages.length === 0) {
      Alert.alert("Error", "Please select at least one village");
      return;
    }

    try {
      setAdding(true);
      await api.post("/linemen", {
        name,
        phone,
        password,
        villageIds: selectedVillages,
      });

      Alert.alert("Success", "Lineman added successfully");
      setShowAddModal(false);
      resetForm();
      fetchLinemen();
    } catch (error) {
      console.error("Add lineman error:", error);
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to add lineman"
      );
    } finally {
      setAdding(false);
    }
  };

  const openAssignModal = (lineman) => {
    setSelectedLineman(lineman);
    setAssignVillages(lineman.assignedVillages?.map((av) => av.village.id) || []);
    setShowAssignModal(true);
  };

  const toggleAssignVillage = (villageId) => {
    if (assignVillages.includes(villageId)) {
      setAssignVillages(assignVillages.filter((id) => id !== villageId));
    } else {
      setAssignVillages([...assignVillages, villageId]);
    }
  };

  const updateVillageAssignment = async () => {
    if (assignVillages.length === 0) {
      Alert.alert("Error", "Please select at least one village");
      return;
    }

    try {
      await api.post(`/linemen/${selectedLineman.id}/assign-villages`, {
        villageIds: assignVillages,
      });

      Alert.alert("Success", "Villages assigned successfully");
      setShowAssignModal(false);
      fetchLinemen();
    } catch (error) {
      console.error("Assign villages error:", error);
      Alert.alert("Error", "Failed to assign villages");
    }
  };

  const resetForm = () => {
    setName("");
    setPhone("");
    setPassword("");
    setSelectedVillages([]);
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#1e40af" />
        <Text style={styles.loadingText}>Loading Linemen...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Add Button */}
      <View style={styles.headerContainer}>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowAddModal(true)}
        >
          <Ionicons name="person-add" size={20} color="#fff" />
          <Text style={styles.addButtonText}>Add Lineman</Text>
        </TouchableOpacity>
      </View>

      {/* Linemen List */}
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {linemen.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={64} color="#9ca3af" />
            <Text style={styles.emptyText}>No linemen added yet</Text>
          </View>
        ) : (
          linemen.map((lineman) => (
            <View key={lineman.id} style={styles.linemanCard}>
              <View style={styles.linemanHeader}>
                <View style={styles.avatarContainer}>
                  <Ionicons name="person" size={32} color="#fff" />
                </View>
                <View style={styles.linemanInfo}>
                  <Text style={styles.linemanName}>{lineman.name}</Text>
                  <Text style={styles.linemanPhone}>{lineman.phone}</Text>
                </View>
              </View>

              {/* Assigned Villages */}
              <View style={styles.villagesSection}>
                <Text style={styles.sectionLabel}>Assigned Villages:</Text>
                {lineman.assignedVillages?.length > 0 ? (
                  <View style={styles.villagesList}>
                    {lineman.assignedVillages.map((av) => (
                      <View key={av.village.id} style={styles.villageChip}>
                        <Ionicons name="location" size={14} color="#1e40af" />
                        <Text style={styles.villageChipText}>
                          {av.village.name}
                        </Text>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text style={styles.noVillagesText}>No villages assigned</Text>
                )}
              </View>

              {/* Active Permits */}
              {lineman.workPermits?.length > 0 && (
                <View style={styles.permitsSection}>
                  <Text style={styles.sectionLabel}>Active Permits:</Text>
                  {lineman.workPermits.map((permit) => (
                    <View key={permit.id} style={styles.permitItem}>
                      <Ionicons name="clipboard-outline" size={16} color="#059669" />
                      <Text style={styles.permitText}>
                        {permit.permitNumber} - {permit.status}
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Actions */}
              <TouchableOpacity
                style={styles.assignButton}
                onPress={() => openAssignModal(lineman)}
              >
                <Ionicons name="map-outline" size={18} color="#1e40af" />
                <Text style={styles.assignButtonText}>Manage Villages</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>

      {/* Add Lineman Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New Lineman</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Ionicons name="close" size={28} color="#1f2937" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <Text style={styles.inputLabel}>Name *</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Enter lineman name"
              />

              <Text style={styles.inputLabel}>Phone Number *</Text>
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={setPhone}
                placeholder="10-digit phone number"
                keyboardType="phone-pad"
                maxLength={10}
              />

              <Text style={styles.inputLabel}>Password *</Text>
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="Enter password"
                secureTextEntry
              />

              <Text style={styles.inputLabel}>Assign Villages *</Text>
              <Text style={styles.inputHint}>
                Select 2-3 villages for this lineman
              </Text>
              <View style={styles.villageCheckboxList}>
                {villages.map((village) => (
                  <TouchableOpacity
                    key={village.id}
                    style={styles.checkboxItem}
                    onPress={() => toggleVillageSelection(village.id)}
                  >
                    <Ionicons
                      name={
                        selectedVillages.includes(village.id)
                          ? "checkbox"
                          : "square-outline"
                      }
                      size={24}
                      color="#1e40af"
                    />
                    <Text style={styles.checkboxLabel}>{village.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity
                style={[styles.submitButton, adding && styles.submitButtonDisabled]}
                onPress={addLineman}
                disabled={adding}
              >
                {adding ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Ionicons name="checkmark-circle" size={20} color="#fff" />
                    <Text style={styles.submitButtonText}>Add Lineman</Text>
                  </>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Assign Villages Modal */}
      <Modal
        visible={showAssignModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAssignModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Manage Villages</Text>
              <TouchableOpacity onPress={() => setShowAssignModal(false)}>
                <Ionicons name="close" size={28} color="#1f2937" />
              </TouchableOpacity>
            </View>

            {selectedLineman && (
              <ScrollView style={styles.modalBody}>
                <View style={styles.linemanPreview}>
                  <Text style={styles.linemanPreviewName}>
                    {selectedLineman.name}
                  </Text>
                  <Text style={styles.linemanPreviewPhone}>
                    {selectedLineman.phone}
                  </Text>
                </View>

                <Text style={styles.inputLabel}>Assigned Villages:</Text>
                <View style={styles.villageCheckboxList}>
                  {villages.map((village) => (
                    <TouchableOpacity
                      key={village.id}
                      style={styles.checkboxItem}
                      onPress={() => toggleAssignVillage(village.id)}
                    >
                      <Ionicons
                        name={
                          assignVillages.includes(village.id)
                            ? "checkbox"
                            : "square-outline"
                        }
                        size={24}
                        color="#1e40af"
                      />
                      <Text style={styles.checkboxLabel}>{village.name}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <TouchableOpacity
                  style={styles.submitButton}
                  onPress={updateVillageAssignment}
                >
                  <Ionicons name="checkmark-circle" size={20} color="#fff" />
                  <Text style={styles.submitButtonText}>Update Villages</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f3f4f6",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#6b7280",
  },
  headerContainer: {
    padding: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  addButton: {
    backgroundColor: "#1e40af",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 14,
    borderRadius: 12,
    gap: 8,
  },
  addButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 16,
    color: "#9ca3af",
    marginTop: 16,
  },
  linemanCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  linemanHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  avatarContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#1e40af",
    alignItems: "center",
    justifyContent: "center",
  },
  linemanInfo: {
    marginLeft: 12,
    flex: 1,
  },
  linemanName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1f2937",
  },
  linemanPhone: {
    fontSize: 14,
    color: "#6b7280",
    marginTop: 2,
  },
  villagesSection: {
    marginBottom: 12,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6b7280",
    marginBottom: 8,
  },
  villagesList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  villageChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#dbeafe",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  villageChipText: {
    fontSize: 13,
    color: "#1e40af",
    fontWeight: "500",
  },
  noVillagesText: {
    fontSize: 14,
    color: "#9ca3af",
    fontStyle: "italic",
  },
  permitsSection: {
    marginBottom: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
  },
  permitItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  permitText: {
    fontSize: 14,
    color: "#059669",
  },
  assignButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#1e40af",
    marginTop: 8,
    gap: 6,
  },
  assignButtonText: {
    color: "#1e40af",
    fontSize: 15,
    fontWeight: "600",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "90%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1f2937",
  },
  modalBody: {
    padding: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
    marginTop: 16,
  },
  inputHint: {
    fontSize: 13,
    color: "#6b7280",
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#fff",
  },
  villageCheckboxList: {
    gap: 12,
  },
  checkboxItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    backgroundColor: "#f9fafb",
    borderRadius: 8,
  },
  checkboxLabel: {
    fontSize: 16,
    color: "#1f2937",
  },
  submitButton: {
    backgroundColor: "#1e40af",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 12,
    marginTop: 24,
    gap: 8,
  },
  submitButtonDisabled: {
    backgroundColor: "#9ca3af",
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  linemanPreview: {
    backgroundColor: "#f3f4f6",
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  linemanPreviewName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1f2937",
  },
  linemanPreviewPhone: {
    fontSize: 14,
    color: "#6b7280",
    marginTop: 4,
  },
});
