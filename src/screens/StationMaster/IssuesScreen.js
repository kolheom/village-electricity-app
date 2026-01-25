import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  Alert,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import api from "../../services/api";

export default function IssuesScreen() {
  const [issues, setIssues] = useState([]);
  const [linemen, setLinemen] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [selectedLineman, setSelectedLineman] = useState(null);
  const [estimatedHours, setEstimatedHours] = useState("2");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [issuesRes, linemenRes] = await Promise.all([
        api.get("/issues"),
        api.get("/linemen"),
      ]);
      setIssues(issuesRes.data || []);
      setLinemen(linemenRes.data?.linemen || []);
    } catch (error) {
      console.error("Error fetching data:", error);
      Alert.alert("Error", "Failed to load issues");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const openCreatePermitModal = (issue) => {
    setSelectedIssue(issue);
    setSelectedLineman(linemen.length > 0 ? linemen[0].id : null);
    setEstimatedHours("2");
    setModalVisible(true);
  };

  const handleCreatePermit = async () => {
    if (!selectedLineman) {
      return Alert.alert("Error", "Please select a lineman");
    }

    setCreating(true);
    try {
      await api.post("/permits", {
        issueId: selectedIssue.id,
        linemanId: selectedLineman,
        powerLineId: selectedIssue.powerLineId,
        estimatedHours: parseInt(estimatedHours),
      });

      Alert.alert("Success", "Work permit created successfully");
      setModalVisible(false);
      fetchData();
    } catch (error) {
      console.error("Create permit error:", error);
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to create permit"
      );
    } finally {
      setCreating(false);
    }
  };

  const renderIssue = ({ item }) => {
    const hasPermit = item.workPermits && item.workPermits.length > 0;
    
    return (
      <View style={styles.issueCard}>
        <View style={styles.issueHeader}>
          <View style={styles.issueTypeContainer}>
            <Ionicons
              name={getIssueIcon(item.issueType)}
              size={20}
              color={getIssueColor(item.status)}
            />
            <Text style={styles.issueType}>{item.issueType}</Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(item.status) },
            ]}
          >
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
        </View>

        <Text style={styles.issueDescription}>{item.description}</Text>

        <View style={styles.issueFooter}>
          <View style={styles.issueInfo}>
            <Ionicons name="person-outline" size={14} color="#64748b" />
            <Text style={styles.infoText}>
              {item.reportedBy?.name || "Unknown"}
            </Text>
          </View>
          <View style={styles.issueInfo}>
            <Ionicons name="time-outline" size={14} color="#64748b" />
            <Text style={styles.infoText}>
              {formatDate(item.createdAt)}
            </Text>
          </View>
        </View>

        {item.status === "OPEN" && !hasPermit && (
          <TouchableOpacity
            style={styles.createPermitBtn}
            onPress={() => openCreatePermitModal(item)}
          >
            <Ionicons name="add-circle-outline" size={18} color="#fff" />
            <Text style={styles.createPermitText}>Create Work Permit</Text>
          </TouchableOpacity>
        )}

        {hasPermit && (
          <View style={styles.permitInfo}>
            <Ionicons name="checkmark-circle" size={16} color="#10b981" />
            <Text style={styles.permitInfoText}>
              Permit created - {item.workPermits[0]?.permitNumber}
            </Text>
          </View>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading issues...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="alert-circle" size={32} color="#fff" />
        <Text style={styles.headerTitle}>Issues</Text>
        <Text style={styles.headerSubtitle}>
          {issues.length} total issue{issues.length !== 1 ? "s" : ""}
        </Text>
      </View>

      {/* Issues List */}
      <FlatList
        data={issues}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderIssue}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="checkmark-circle" size={64} color="#10b981" />
            <Text style={styles.emptyText}>No issues reported</Text>
          </View>
        }
      />

      {/* Create Permit Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Create Work Permit</Text>

            {selectedIssue && (
              <View style={styles.issuePreview}>
                <Text style={styles.previewLabel}>Issue:</Text>
                <Text style={styles.previewValue}>
                  {selectedIssue.issueType}
                </Text>
                <Text style={styles.previewDesc}>
                  {selectedIssue.description}
                </Text>
              </View>
            )}

            <Text style={styles.inputLabel}>Select Lineman</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={selectedLineman}
                onValueChange={setSelectedLineman}
              >
                {linemen.map((lineman) => (
                  <Picker.Item
                    key={lineman.id}
                    label={`${lineman.name} (${lineman.phone})`}
                    value={lineman.id}
                  />
                ))}
              </Picker>
            </View>

            <Text style={styles.inputLabel}>Estimated Hours</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={estimatedHours}
                onValueChange={setEstimatedHours}
              >
                <Picker.Item label="1 hour" value="1" />
                <Picker.Item label="2 hours" value="2" />
                <Picker.Item label="3 hours" value="3" />
                <Picker.Item label="4 hours" value="4" />
                <Picker.Item label="5 hours" value="5" />
              </Picker>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setModalVisible(false)}
                disabled={creating}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.saveBtn, creating && styles.saveBtnDisabled]}
                onPress={handleCreatePermit}
                disabled={creating}
              >
                {creating ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.saveText}>Create Permit</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// Helper functions
const getIssueIcon = (type) => {
  switch (type) {
    case "POWER_CUT":
      return "flash-off";
    case "TRANSFORMER":
      return "hardware-chip";
    case "METER":
      return "speedometer";
    case "POWER_LINE":
      return "git-network";
    default:
      return "alert-circle";
  }
};

const getIssueColor = (status) => {
  switch (status) {
    case "OPEN":
      return "#ef4444";
    case "IN_PROGRESS":
      return "#f59e0b";
    case "RESOLVED":
      return "#10b981";
    default:
      return "#64748b";
  }
};

const getStatusColor = (status) => {
  switch (status) {
    case "OPEN":
      return "#fee2e2";
    case "IN_PROGRESS":
      return "#fef3c7";
    case "RESOLVED":
      return "#dcfce7";
    default:
      return "#f1f5f9";
  }
};

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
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
  },
  issueCard: {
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
  issueHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  issueTypeContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  issueType: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
    marginLeft: 8,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#1e293b",
  },
  issueDescription: {
    fontSize: 14,
    color: "#64748b",
    marginBottom: 12,
    lineHeight: 20,
  },
  issueFooter: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 12,
  },
  issueInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  infoText: {
    fontSize: 12,
    color: "#64748b",
  },
  createPermitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#2563eb",
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  createPermitText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  permitInfo: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#dcfce7",
    padding: 10,
    borderRadius: 8,
    gap: 8,
  },
  permitInfoText: {
    fontSize: 13,
    color: "#166534",
    fontWeight: "500",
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
    maxHeight: "80%",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 16,
  },
  issuePreview: {
    backgroundColor: "#f8fafc",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  previewLabel: {
    fontSize: 12,
    color: "#64748b",
    marginBottom: 4,
  },
  previewValue: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
  },
  previewDesc: {
    fontSize: 13,
    color: "#64748b",
    marginTop: 4,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#475569",
    marginBottom: 8,
    marginTop: 8,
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
