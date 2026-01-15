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
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import api from "../../services/api";

export default function ManageTalukas() {
  const [talukas, setTalukas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [editId, setEditId] = useState(null);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchTalukas();
  }, []);

  const fetchTalukas = async () => {
    try {
      const res = await api.get("/location/talukas/my");
      setTalukas(res.data || []);
    } catch (error) {
      console.error("Error fetching talukas:", error?.response?.data || error.message);
      Alert.alert("Error", "Failed to load talukas");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchTalukas();
  };

  const openCreateModal = () => {
    setEditId(null);
    setName("");
    setModalVisible(true);
  };

  const openEditModal = (taluka) => {
    setEditId(taluka.id);
    setName(taluka.name || "");
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      return Alert.alert("Validation", "Taluka name is required");
    }

    setSaving(true);

    try {
      if (editId) {
        await api.put(`/location/taluka/${editId}`, {
          name: name.trim(),
        });
        Alert.alert("Success", "Taluka updated successfully");
      } else {
        await api.post("/location/taluka", {
          name: name.trim(),
        });
        Alert.alert("Success", "Taluka created successfully");
      }

      setModalVisible(false);
      fetchTalukas();
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        error.message ||
        "Failed to save taluka";
      Alert.alert("Error", msg);
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (id) => {
    Alert.alert("Delete taluka", "Are you sure you want to delete this taluka?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => deleteTaluka(id),
      },
    ]);
  };

  const deleteTaluka = async (id) => {
    try {
      await api.delete(`/location/taluka/${id}`);
      Alert.alert("Deleted", "Taluka deleted successfully");
      fetchTalukas();
    } catch (error) {
      console.error("Delete taluka error:", error?.response?.data || error.message);
      Alert.alert("Error", "Failed to delete taluka");
    }
  };

  const renderTaluka = ({ item }) => (
    <View style={styles.talukaCard}>
      <View style={styles.talukaLeft}>
        <View style={styles.iconCircle}>
          <Ionicons name="business" size={20} color="#10b981" />
        </View>
        <View>
          <Text style={styles.talukaName}>{item.name}</Text>
          <Text style={styles.talukaMeta}>
            District: {item.district?.name || "N/A"}
          </Text>
        </View>
      </View>

      <View style={styles.talukaRight}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => openEditModal(item)}
        >
          <Ionicons name="create-outline" size={20} color="#1d4ed8" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => confirmDelete(item.id)}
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
        <Text style={styles.loadingText}>Loading talukas...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="business" size={28} color="#fff" />
        <Text style={styles.headerTitle}>Manage Talukas</Text>
        <Text style={styles.headerSubtitle}>
          {talukas.length} taluka{talukas.length !== 1 ? "s" : ""}
        </Text>
      </View>

      <FlatList
        data={talukas}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderTaluka}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="business-outline" size={40} color="#9ca3af" />
            <Text style={styles.emptyText}>No talukas yet</Text>
          </View>
        }
      />

      <TouchableOpacity style={styles.fab} onPress={openCreateModal}>
        <Ionicons name="add" size={26} color="#fff" />
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editId ? "Edit Taluka" : "Create Taluka"}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Taluka name"
              value={name}
              onChangeText={setName}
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
                    {editId ? "Update" : "Create"}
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
  talukaCard: {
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
  talukaLeft: {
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
  talukaName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
  },
  talukaMeta: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 2,
  },
  talukaRight: {
    flexDirection: "row",
  },
  iconButton: {
    marginLeft: 8,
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
    marginBottom: 12,
  },
  modalActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 4,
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
