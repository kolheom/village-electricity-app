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
import { Picker } from "@react-native-picker/picker"; // npm i @react-native-picker/picker
import api from "../../services/api";

export default function ManageAdmins() {
  const [admins, setAdmins] = useState([]);
  const [districts, setDistricts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [editId, setEditId] = useState(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [selectedDistrictId, setSelectedDistrictId] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchAdmins();
    fetchDistricts();
  }, []);

  const fetchAdmins = async () => {
    try {
      const res = await api.get("/users/admins");
      setAdmins(res.data || []);
    } catch (error) {
      console.error("Error fetching admins:", error?.response?.data || error.message);
      Alert.alert("Error", "Failed to load admins");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchDistricts = async () => {
    try {
      const res = await api.get("/location/districts");
      setDistricts(res.data || []);
    } catch (error) {
      console.error("Error fetching districts:", error?.response?.data || error.message);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchAdmins();
  };

  const openCreateModal = () => {
    setEditId(null);
    setName("");
    setPhone("");
    setPassword("");
    setSelectedDistrictId(null);
    setModalVisible(true);
  };

  const openEditModal = (admin) => {
    setEditId(admin.id);
    setName(admin.name || "");
    setPhone(admin.phone || "");
    setPassword(""); // not editing password here
    setSelectedDistrictId(admin.district?.id || null);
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
      await api.put(`/users/admins/${editId}`, {
        name: name.trim(),
        phone: phone.trim(),
        districtId: selectedDistrictId || null,
      });
      Alert.alert("Success", "Admin updated successfully");
      setModalVisible(false);
    } else {
      await api.post("/users/admins", {
        name: name.trim(),
        phone: phone.trim(),
        password: password.trim(),
        districtId: selectedDistrictId || null,
      });
      Alert.alert("Success", "Admin created successfully");
      setModalVisible(false);
    }

    fetchAdmins();
  } catch (error) {
    const msg =
      error.response?.data?.message ||
      error.message ||
      "Failed to save admin";

    if (msg === "User already exists") {
      Alert.alert(
        "User already exists",
        "This phone number is already registered. Please enter a different phone number."
      );
      // DO NOT close modal here, user can just change phone field.
    } else {
      Alert.alert("Error", msg);
      setModalVisible(false); // only close for other errors if you want
    }

    console.log("Save admin error:", msg);
  } finally {
    setSaving(false);
  }
};

  const confirmDelete = (id) => {
    Alert.alert("Delete admin", "Are you sure you want to delete this admin?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => deleteAdmin(id),
      },
    ]);
  };

  const deleteAdmin = async (id) => {
    try {
      await api.delete(`/users/admins/${id}`);
      Alert.alert("Deleted", "Admin deleted successfully");
      fetchAdmins();
    } catch (error) {
      console.error("Delete admin error:", error?.response?.data || error.message);
      Alert.alert("Error", "Failed to delete admin");
    }
  };

  const renderAdmin = ({ item }) => (
    <View style={styles.adminCard}>
      <View style={styles.adminLeft}>
        <View style={styles.iconCircle}>
          <Ionicons name="person" size={20} color="#2563eb" />
        </View>
        <View>
          <Text style={styles.adminName}>{item.name}</Text>
          <Text style={styles.adminMeta}>Phone: {item.phone}</Text>
          <Text style={styles.adminMeta}>
            District: {item.district?.name || "Not assigned"}
          </Text>
        </View>
      </View>

      <View style={styles.adminRight}>
        <Text style={styles.roleBadge}>ADMIN</Text>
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
        <Text style={styles.loadingText}>Loading admins...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="people" size={28} color="#fff" />
        <Text style={styles.headerTitle}>Manage Admins</Text>
        <Text style={styles.headerSubtitle}>
          {admins.length} admin{admins.length !== 1 ? "s" : ""}
        </Text>
      </View>

      {/* List */}
      <FlatList
        data={admins}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderAdmin}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={40} color="#9ca3af" />
            <Text style={styles.emptyText}>No admins yet</Text>
          </View>
        }
      />

      {/* Floating Add Button */}
      <TouchableOpacity style={styles.fab} onPress={openCreateModal}>
        <Ionicons name="person-add" size={26} color="#fff" />
      </TouchableOpacity>

      {/* Create / Edit Admin Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editId ? "Edit Admin" : "Create Admin"}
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
                selectedValue={selectedDistrictId}
                onValueChange={(value) => setSelectedDistrictId(value)}
              >
                <Picker.Item label="Select district (optional)" value={null} />
                {districts.map((d) => (
                  <Picker.Item key={d.id} label={d.name} value={d.id} />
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
  adminCard: {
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
  adminLeft: {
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
  adminName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
  },
  adminMeta: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 2,
  },
  adminRight: {
    alignItems: "flex-end",
  },
  roleBadge: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1d4ed8",
    backgroundColor: "#dbeafe",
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
