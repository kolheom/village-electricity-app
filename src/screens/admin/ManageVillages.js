import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  RefreshControl,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import api from "../../services/api";

export default function ManageVillages() {
  const [villages, setVillages] = useState([]);
  const [talukas, setTalukas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editId, setEditId] = useState(null);
  const [name, setName] = useState("");
  const [selectedTalukaId, setSelectedTalukaId] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [villagesRes, talukasRes] = await Promise.all([
        api.get("/location/villages"),
        api.get("/location/talukas/my"),
      ]);
      setVillages(villagesRes.data || []);
      setTalukas(talukasRes.data || []);
    } catch (error) {
      console.error("Error fetching data:", error);
      Alert.alert("Error", "Failed to load villages");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const openCreateModal = () => {
    setEditId(null);
    setName("");
    setSelectedTalukaId(talukas.length > 0 ? talukas[0].id : null);
    setModalVisible(true);
  };

  const openEditModal = (village) => {
    setEditId(village.id);
    setName(village.name || "");
    setSelectedTalukaId(village.talukaId);
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      return Alert.alert("Validation", "Village name is required");
    }

    if (!selectedTalukaId) {
      return Alert.alert("Validation", "Please select a taluka");
    }

    setSaving(true);
    try {
      if (editId) {
        await api.put(`/location/village/${editId}`, {
          name: name.trim(),
          talukaId: selectedTalukaId,
        });
        Alert.alert("Success", "Village updated successfully");
      } else {
        await api.post("/location/village", {
          name: name.trim(),
          talukaId: selectedTalukaId,
        });
        Alert.alert("Success", "Village created successfully");
      }

      setModalVisible(false);
      fetchData();
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        error.message ||
        "Failed to save village";
      Alert.alert("Error", msg);
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (id, villageName) => {
    Alert.alert(
      "Delete Village",
      `Are you sure you want to delete "${villageName}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteVillage(id),
        },
      ]
    );
  };

  const deleteVillage = async (id) => {
    try {
      await api.delete(`/location/village/${id}`);
      Alert.alert("Deleted", "Village deleted successfully");
      fetchData();
    } catch (error) {
      console.error("Delete village error:", error?.response?.data || error.message);
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to delete village"
      );
    }
  };

  const renderVillage = ({ item }) => (
    <View style={styles.villageCard}>
      <View style={styles.villageLeft}>
        <View style={styles.iconCircle}>
          <Ionicons name="location" size={20} color="#10b981" />
        </View>
        <View style={styles.villageInfo}>
          <Text style={styles.villageName}>{item.name}</Text>
          <Text style={styles.villageMeta}>
            Taluka: {item.taluka?.name || "N/A"}
          </Text>
          {item.taluka?.district && (
            <Text style={styles.villageMetaSmall}>
              District: {item.taluka.district.name}
            </Text>
          )}
        </View>
      </View>
      <View style={styles.villageRight}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => openEditModal(item)}
        >
          <Ionicons name="pencil" size={20} color="#2563eb" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => confirmDelete(item.id, item.name)}
        >
          <Ionicons name="trash" size={20} color="#ef4444" />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading villages...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="location" size={32} color="#fff" />
        <Text style={styles.headerTitle}>Manage Villages</Text>
        <Text style={styles.headerSubtitle}>
          {villages.length} village{villages.length !== 1 ? "s" : ""}
        </Text>
      </View>

      {/* Villages List */}
      <FlatList
        data={villages}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderVillage}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="location-outline" size={64} color="#cbd5e1" />
            <Text style={styles.emptyText}>No villages yet</Text>
          </View>
        }
      />

      {/* Add Button (FAB) */}
      <TouchableOpacity style={styles.fab} onPress={openCreateModal}>
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      {/* Create/Edit Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>
                {editId ? "Edit Village" : "Create Village"}
              </Text>

              <Text style={styles.inputLabel}>Village Name</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Enter village name"
                placeholderTextColor="#94a3b8"
              />

              <Text style={styles.inputLabel}>Select Taluka</Text>
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={selectedTalukaId}
                  onValueChange={setSelectedTalukaId}
                >
                  {talukas.map((taluka) => (
                    <Picker.Item
                      key={taluka.id}
                      label={`${taluka.name} (${taluka.district?.name || ""})`}
                      value={taluka.id}
                    />
                  ))}
                </Picker>
              </View>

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
                      {editId ? "Update" : "Create"}
                    </Text>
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
  listContent: {
    padding: 16,
    paddingBottom: 80,
  },
  villageCard: {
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
  villageLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#d1fae5",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  villageInfo: {
    flex: 1,
  },
  villageName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
  },
  villageMeta: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 2,
  },
  villageMetaSmall: {
    fontSize: 11,
    color: "#94a3b8",
    marginTop: 2,
  },
  villageRight: {
    flexDirection: "row",
  },
  iconButton: {
    marginLeft: 8,
    padding: 4,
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
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: "80%",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1e293b",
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
  pickerWrapper: {
    backgroundColor: "#f8fafc",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginBottom: 12,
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
