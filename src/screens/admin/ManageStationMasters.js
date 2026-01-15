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
import { Picker } from "@react-native-picker/picker";
import api from "../../services/api";

export default function ManageStationMasters() {
  const [stationMasters, setStationMasters] = useState([]);
  const [talukas, setTalukas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [editId, setEditId] = useState(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [selectedTalukaId, setSelectedTalukaId] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchStationMasters();
    fetchTalukas();
  }, []);

  const fetchStationMasters = async () => {
    try {
      const res = await api.get("/users/station-masters");
      setStationMasters(res.data || []);
    } catch (error) {
      console.error("Error fetching station masters:", error?.response?.data || error.message);
      Alert.alert("Error", "Failed to load station masters");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchTalukas = async () => {
    try {
      const res = await api.get("/location/talukas/my");
      setTalukas(res.data || []);
    } catch (error) {
      console.error("Error fetching talukas:", error?.response?.data || error.message);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchStationMasters();
  };

  const openCreateModal = () => {
    setEditId(null);
    setName("");
    setPhone("");
    setPassword("");
    setSelectedTalukaId(null);
    setModalVisible(true);
  };

  const openEditModal = (sm) => {
    setEditId(sm.id);
    setName(sm.name || "");
    setPhone(sm.phone || "");
    setPassword("");
    setSelectedTalukaId(sm.taluka?.id || null);
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!name.trim() || !phone.trim() || (!editId && !password.trim())) {
      return Alert.alert(
        "Validation",
        editId
          ? "Name and phone are required"
          : "Name, phone and password are required"
      );
    }

    setSaving(true);

    try {
      if (editId) {
        await api.put(`/users/station-masters/${editId}`, {
          name: name.trim(),
          phone: phone.trim(),
          talukaId: selectedTalukaId || null,
        });
        Alert.alert("Success", "Station Master updated successfully");
      } else {
        await api.post("/users/station-masters", {
          name: name.trim(),
          phone: phone.trim(),
          password: password.trim(),
          talukaId: selectedTalukaId || null,
        });
        Alert.alert("Success", "Station Master created successfully");
      }

      setModalVisible(false);
      fetchStationMasters();
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        error.message ||
        "Failed to save station master";

      if (msg === "User already exists") {
        Alert.alert(
          "User already exists",
          "This phone number is already registered. Please use a different phone number."
        );
      } else {
        Alert.alert("Error", msg);
      }
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (id) => {
    Alert.alert(
      "Delete Station Master",
      "Are you sure you want to delete this station master?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteStationMaster(id),
        },
      ]
    );
  };

  const deleteStationMaster = async (id) => {
    try {
      await api.delete(`/users/station-masters/${id}`);
      Alert.alert("Deleted", "Station Master deleted successfully");
      fetchStationMasters();
    } catch (error) {
      console.error("Delete error:", error?.response?.data || error.message);
      Alert.alert("Error", "Failed to delete station master");
    }
  };

  const renderStationMaster = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardLeft}>
        <View style={styles.iconCircle}>
          <Ionicons name="person" size={20} color="#f59e0b" />
        </View>
        <View>
          <Text style={styles.cardName}>{item.name}</Text>
          <Text style={styles.cardMeta}>Phone: {item.phone}</Text>
          <Text style={styles.cardMeta}>
            Taluka: {item.taluka?.name || "Not assigned"}
          </Text>
        </View>
      </View>

      <View style={styles.cardRight}>
        <Text style={styles.roleBadge}>SM</Text>
        <View style={styles.actionsRow}>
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
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading station masters...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="people" size={28} color="#fff" />
        <Text style={styles.headerTitle}>Station Masters</Text>
        <Text style={styles.headerSubtitle}>
          {stationMasters.length} station master{stationMasters.length !== 1 ? "s" : ""}
        </Text>
      </View>

      <FlatList
        data={stationMasters}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderStationMaster}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={40} color="#9ca3af" />
            <Text style={styles.emptyText}>No station masters yet</Text>
          </View>
        }
      />

      <TouchableOpacity style={styles.fab} onPress={openCreateModal}>
        <Ionicons name="person-add" size={26} color="#fff" />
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
              {editId ? "Edit Station Master" : "Create Station Master"}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Full name"
              value={name}
              onChangeText={setName}
            />

            <TextInput
              style={styles.input}
              placeholder="Phone"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />

            {!editId && (
              <TextInput
                style={styles.input}
                placeholder="Password"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
            )}

            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={selectedTalukaId}
                onValueChange={(value) => setSelectedTalukaId(value)}
              >
                <Picker.Item label="Select taluka (optional)" value={null} />
                {talukas.map((t) => (
                  <Picker.Item key={t.id} label={t.name} value={t.id} />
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
  card: {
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
  cardLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#fef3c7",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  cardName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
  },
  cardMeta: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 2,
  },
  cardRight: {
    alignItems: "flex-end",
  },
  roleBadge: {
    fontSize: 12,
    fontWeight: "600",
    color: "#d97706",
    backgroundColor: "#fef3c7",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 6,
  },
  actionsRow: {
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
