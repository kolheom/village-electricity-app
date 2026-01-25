import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  RefreshControl,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import api from "../../services/api";

export default function LinemenScreen() {
  const [linemen, setLinemen] = useState([]);
  const [villages, setVillages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Add lineman modal
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [selectedVillages, setSelectedVillages] = useState([]);
  const [saving, setSaving] = useState(false);

  // Assign villages modal
  const [assignModalVisible, setAssignModalVisible] = useState(false);
  const [currentLineman, setCurrentLineman] = useState(null);
  const [assignedVillageIds, setAssignedVillageIds] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);
const fetchData = async () => {
  try {
    // Fetch linemen first
    const linemenRes = await api.get("/linemen");
    setLinemen(linemenRes.data?.linemen || []);
    
    // Try to fetch villages, but don't fail if it errors
    try {
      const villagesRes = await api.get("/location/villages/my");
      setVillages(villagesRes.data || []);
    } catch (villageError) {
      console.error("Error fetching villages:", villageError);
      console.error("Village error response:", villageError.response?.data);
      // Set empty array so the rest of the screen still works
      setVillages([]);
      Alert.alert(
        "Warning", 
        "Could not load villages. Please check backend logs."
      );
    }
  } catch (error) {
    console.error("Error fetching data:", error);
    Alert.alert("Error", "Failed to load linemen");
  } finally {
    setLoading(false);
    setRefreshing(false);
  }
};


  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const openAddModal = () => {
    setName("");
    setPhone("");
    setPassword("");
    setSelectedVillages([]);
    setAddModalVisible(true);
  };

  const handleAddLineman = async () => {
    if (!name.trim() || !phone.trim() || !password.trim()) {
      return Alert.alert("Error", "All fields are required");
    }

    if (phone.length !== 10) {
      return Alert.alert("Error", "Phone number must be 10 digits");
    }

    if (selectedVillages.length === 0) {
      return Alert.alert("Error", "Please select at least one village");
    }

    setSaving(true);
    try {
      await api.post("/linemen", {
        name: name.trim(),
        phone: phone.trim(),
        password: password.trim(),
        villageIds: selectedVillages,
      });

      Alert.alert("Success", "Lineman added successfully");
      setAddModalVisible(false);
      fetchData();
    } catch (error) {
      console.error("Add lineman error:", error);
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to add lineman"
      );
    } finally {
      setSaving(false);
    }
  };

  const openAssignModal = (lineman) => {
    setCurrentLineman(lineman);
    const currentVillageIds = lineman.assignedVillages.map(
      (av) => av.village.id
    );
    setAssignedVillageIds(currentVillageIds);
    setAssignModalVisible(true);
  };

// In LinemenScreen.js
const handleAssignVillages = async () => {
  if (assignedVillageIds.length === 0) {
    return Alert.alert("Error", "Please select at least one village");
  }

  setSaving(true);
  try {
    // ✅ FIX: Change from /villages to /assign-villages
    await api.post(`/linemen/${currentLineman.id}/assign-villages`, {
      villageIds: assignedVillageIds,
    });
    Alert.alert("Success", "Villages assigned successfully");
    setAssignModalVisible(false);
    fetchData();
  } catch (error) {
    console.error("Assign villages error:", error);
    Alert.alert(
      "Error",
      error.response?.data?.message || "Failed to assign villages"
    );
  } finally {
    setSaving(false);
  }
};

  const toggleVillageSelection = (villageId) => {
    setSelectedVillages((prev) =>
      prev.includes(villageId)
        ? prev.filter((id) => id !== villageId)
        : [...prev, villageId]
    );
  };

  const toggleAssignedVillage = (villageId) => {
    setAssignedVillageIds((prev) =>
      prev.includes(villageId)
        ? prev.filter((id) => id !== villageId)
        : [...prev, villageId]
    );
  };

  const renderLineman = ({ item }) => {
    const activePermitsCount = item.workPermits?.length || 0;
    const villagesCount = item.assignedVillages?.length || 0;

    return (
      <View style={styles.linemanCard}>
        <View style={styles.linemanHeader}>
          <View style={styles.linemanLeft}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>
                {item.name.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View>
              <Text style={styles.linemanName}>{item.name}</Text>
              <Text style={styles.linemanPhone}>{item.phone}</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.assignBtn}
            onPress={() => openAssignModal(item)}
          >
            <Ionicons name="location" size={16} color="#2563eb" />
            <Text style={styles.assignBtnText}>Assign</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.linemanStats}>
          <View style={styles.statItem}>
            <Ionicons name="location-outline" size={16} color="#64748b" />
            <Text style={styles.statText}>
              {villagesCount} village{villagesCount !== 1 ? "s" : ""}
            </Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="document-text-outline" size={16} color="#64748b" />
            <Text style={styles.statText}>
              {activePermitsCount} active permit{activePermitsCount !== 1 ? "s" : ""}
            </Text>
          </View>
        </View>

        {/* Assigned Villages */}
        {villagesCount > 0 && (
          <View style={styles.villagesContainer}>
            <Text style={styles.villagesLabel}>Assigned Villages:</Text>
            <View style={styles.villagesList}>
              {item.assignedVillages.map((av) => (
                <View key={av.village.id} style={styles.villageChip}>
                  <Text style={styles.villageChipText}>{av.village.name}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Active Permits */}
        {activePermitsCount > 0 && (
          <View style={styles.permitsContainer}>
            <Text style={styles.permitsLabel}>Active Permits:</Text>
            {item.workPermits.map((permit) => (
              <View key={permit.id} style={styles.permitRow}>
                <View
                  style={[
                    styles.permitStatusDot,
                    { backgroundColor: getPermitDotColor(permit.status) },
                  ]}
                />
                <Text style={styles.permitText}>
                  {permit.permitNumber} - {permit.issue.village.name}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading linemen...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="people" size={32} color="#fff" />
        <Text style={styles.headerTitle}>Linemen</Text>
        <Text style={styles.headerSubtitle}>
          {linemen.length} lineme{linemen.length !== 1 ? "n" : "n"}
        </Text>
      </View>

      {/* Linemen List */}
      <FlatList
        data={linemen}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderLineman}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={64} color="#cbd5e1" />
            <Text style={styles.emptyText}>No linemen yet</Text>
            <Text style={styles.emptySubtext}>Add linemen to get started</Text>
          </View>
        }
      />

      {/* Add Button (FAB) */}
      <TouchableOpacity style={styles.fab} onPress={openAddModal}>
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      {/* Add Lineman Modal */}
      <Modal
        visible={addModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAddModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>Add New Lineman</Text>

              <Text style={styles.inputLabel}>Name</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Enter lineman name"
                placeholderTextColor="#94a3b8"
              />

              <Text style={styles.inputLabel}>Phone (10 digits)</Text>
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={setPhone}
                placeholder="Enter phone number"
                placeholderTextColor="#94a3b8"
                keyboardType="phone-pad"
                maxLength={10}
              />

              <Text style={styles.inputLabel}>Password</Text>
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="Enter password"
                placeholderTextColor="#94a3b8"
                secureTextEntry
              />

              <Text style={styles.inputLabel}>
                Assign Villages (Select 2-3)
              </Text>
              <View style={styles.villageSelectionContainer}>
                {villages.map((village) => (
                  <TouchableOpacity
                    key={village.id}
                    style={[
                      styles.villageSelectCard,
                      selectedVillages.includes(village.id) &&
                        styles.villageSelectCardActive,
                    ]}
                    onPress={() => toggleVillageSelection(village.id)}
                  >
                    <Ionicons
                      name={
                        selectedVillages.includes(village.id)
                          ? "checkbox"
                          : "square-outline"
                      }
                      size={20}
                      color={
                        selectedVillages.includes(village.id)
                          ? "#2563eb"
                          : "#94a3b8"
                      }
                    />
                    <Text
                      style={[
                        styles.villageSelectText,
                        selectedVillages.includes(village.id) &&
                          styles.villageSelectTextActive,
                      ]}
                    >
                      {village.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => setAddModalVisible(false)}
                  disabled={saving}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
                  onPress={handleAddLineman}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.saveText}>Add Lineman</Text>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Assign Villages Modal */}
      <Modal
        visible={assignModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAssignModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>Assign Villages</Text>
              <Text style={styles.modalSubtitle}>
                {currentLineman?.name}
              </Text>

              <Text style={styles.inputLabel}>Select Villages</Text>
              <View style={styles.villageSelectionContainer}>
                {villages.map((village) => (
                  <TouchableOpacity
                    key={village.id}
                    style={[
                      styles.villageSelectCard,
                      assignedVillageIds.includes(village.id) &&
                        styles.villageSelectCardActive,
                    ]}
                    onPress={() => toggleAssignedVillage(village.id)}
                  >
                    <Ionicons
                      name={
                        assignedVillageIds.includes(village.id)
                          ? "checkbox"
                          : "square-outline"
                      }
                      size={20}
                      color={
                        assignedVillageIds.includes(village.id)
                          ? "#2563eb"
                          : "#94a3b8"
                      }
                    />
                    <Text
                      style={[
                        styles.villageSelectText,
                        assignedVillageIds.includes(village.id) &&
                          styles.villageSelectTextActive,
                      ]}
                    >
                      {village.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => setAssignModalVisible(false)}
                  disabled={saving}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
                  onPress={handleAssignVillages}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.saveText}>Update</Text>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// Helper function
const getPermitDotColor = (status) => {
  switch (status) {
    case "PENDING":
      return "#f59e0b";
    case "APPROVED":
      return "#2563eb";
    case "COMPLETED":
      return "#10b981";
    default:
      return "#94a3b8";
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8fafc",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#64748b",
  },
  header: {
    backgroundColor: "#2563eb",
    padding: 24,
    paddingTop: 50,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    marginTop: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#dbeafe",
    marginTop: 4,
  },
  listContent: {
    padding: 16,
    paddingBottom: 80,
  },
  linemanCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  linemanHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  linemanLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#dbeafe",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#2563eb",
  },
  linemanName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
  },
  linemanPhone: {
    fontSize: 13,
    color: "#64748b",
    marginTop: 2,
  },
  assignBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#dbeafe",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  assignBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#2563eb",
  },
  linemanStats: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 12,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statText: {
    fontSize: 13,
    color: "#64748b",
  },
  villagesContainer: {
    backgroundColor: "#f8fafc",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  villagesLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748b",
    marginBottom: 8,
  },
  villagesList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  villageChip: {
    backgroundColor: "#dbeafe",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  villageChipText: {
    fontSize: 12,
    color: "#1e40af",
    fontWeight: "500",
  },
  permitsContainer: {
    backgroundColor: "#fffbeb",
    padding: 12,
    borderRadius: 8,
  },
  permitsLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#92400e",
    marginBottom: 8,
  },
  permitRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  permitStatusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  permitText: {
    fontSize: 12,
    color: "#78350f",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyText: {
    marginTop: 12,
    fontSize: 16,
    color: "#9ca3af",
    fontWeight: "600",
  },
  emptySubtext: {
    marginTop: 4,
    fontSize: 13,
    color: "#cbd5e1",
  },
  fab: {
    position: "absolute",
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#2563eb",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: "90%",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 15,
    color: "#64748b",
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#475569",
    marginBottom: 8,
    marginTop: 8,
  },
  input: {
    backgroundColor: "#f8fafc",
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginBottom: 12,
    color: "#1e293b",
  },
  villageSelectionContainer: {
    gap: 8,
    marginBottom: 16,
  },
  villageSelectCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    padding: 12,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#e2e8f0",
    gap: 10,
  },
  villageSelectCardActive: {
    backgroundColor: "#eff6ff",
    borderColor: "#2563eb",
  },
  villageSelectText: {
    fontSize: 14,
    color: "#64748b",
    fontWeight: "500",
  },
  villageSelectTextActive: {
    color: "#1e40af",
    fontWeight: "600",
  },
  modalActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
  },
  cancelBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    alignItems: "center",
  },
  cancelText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#64748b",
  },
  saveBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#2563eb",
    alignItems: "center",
  },
  saveBtnDisabled: {
    backgroundColor: "#94a3b8",
  },
  saveText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#fff",
  },
});
