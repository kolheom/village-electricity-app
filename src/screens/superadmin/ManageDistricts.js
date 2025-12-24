import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import api from "../../services/api";

export default function ManageDistricts() {
  const [districts, setDistricts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentDistrict, setCurrentDistrict] = useState(null);
  const [districtName, setDistrictName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchDistricts();
  }, []);

  const fetchDistricts = async () => {
    try {
      const res = await api.get("/location/districts");
      setDistricts(res.data);
    } catch (error) {
      console.error("Error fetching districts:", error);
      Alert.alert("Error", "Failed to load districts");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchDistricts();
  };

  const openCreateModal = () => {
    setEditMode(false);
    setCurrentDistrict(null);
    setDistrictName("");
    setModalVisible(true);
  };

  const openEditModal = (district) => {
    setEditMode(true);
    setCurrentDistrict(district);
    setDistrictName(district.name);
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!districtName.trim()) {
      return Alert.alert("Error", "District name is required");
    }

    setSaving(true);

    try {
      if (editMode) {
        // Update district
        await api.put(`/location/district/${currentDistrict.id}`, {
          name: districtName.trim(),
        });
        Alert.alert("Success", "District updated successfully");
      } else {
        // Create district
        await api.post("/location/district", {
          name: districtName.trim(),
        });
        Alert.alert("Success", "District created successfully");
      }

      setModalVisible(false);
      fetchDistricts();
    } catch (error) {
      console.error("Save district error:", error);
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to save district"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (district) => {
    Alert.alert(
      "Delete District",
      `Are you sure you want to delete "${district.name}"? This will also delete all talukas and villages under it.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await api.delete(`/location/district/${district.id}`);
              Alert.alert("Success", "District deleted");
              fetchDistricts();
            } catch (error) {
              console.error("Delete district error:", error);
              Alert.alert(
                "Error",
                error.response?.data?.message || "Failed to delete district"
              );
            }
          },
        },
      ]
    );
  };

  const renderDistrict = ({ item }) => (
    <View style={styles.districtCard}>
      <View style={styles.districtLeft}>
        <View style={styles.iconCircle}>
          <Ionicons name="map" size={20} color="#2563eb" />
        </View>
        <View>
          <Text style={styles.districtName}>{item.name}</Text>
          <Text style={styles.districtMeta}>
            ID: {item.id} • Talukas: {item._count?.talukas || 0}
          </Text>
        </View>
      </View>

      <View style={styles.districtActions}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => openEditModal(item)}
        >
          <Ionicons name="create-outline" size={20} color="#2563eb" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => handleDelete(item)}
        >
          <Ionicons name="trash-outline" size={20} color="#ef4444" />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading districts...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="map" size={28} color="#fff" />
        <Text style={styles.headerTitle}>Manage Districts</Text>
        <Text style={styles.headerSubtitle}>
          {districts.length} district{districts.length !== 1 ? "s" : ""}
        </Text>
      </View>

      {/* List */}
      <FlatList
        data={districts}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderDistrict}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="map-outline" size={40} color="#9ca3af" />
            <Text style={styles.emptyText}>No districts yet</Text>
          </View>
        }
      />

      {/* Floating Add Button */}
      <TouchableOpacity style={styles.fab} onPress={openCreateModal}>
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      {/* Create/Edit Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editMode ? "Edit District" : "Create District"}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="District Name"
              value={districtName}
              onChangeText={setDistrictName}
              autoFocus
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setModalVisible(false)}
                disabled={saving}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
                onPress={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.saveText}>
                    {editMode ? "Update" : "Create"}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  header: {
    backgroundColor: "#2563eb",
    padding: 20,
    paddingTop: 50,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#fff",
    marginTop: 4,
  },
  headerSubtitle: {
    fontSize: 13,
    color: "#dbeafe",
    marginTop: 2,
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
  listContent: {
    padding: 16,
    paddingBottom: 80,
  },
  districtCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  districtLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#dbeafe",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  districtName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
  },
  districtMeta: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 2,
  },
  districtActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    padding: 8,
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
    justifyContent: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 16,
  },
  input: {
    backgroundColor: "#f8fafc",
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: "row",
    gap: 12,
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
