import React, { useState, useEffect } from "react";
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
import { Picker } from "@react-native-picker/picker";
import api from "../../services/api";

export default function SMIssuesScreen({ navigation }) {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState("ALL"); // ALL, OPEN, IN_PROGRESS, RESOLVED

  // Create Permit Modal State
  const [showCreatePermit, setShowCreatePermit] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [linemen, setLinemen] = useState([]);
  const [selectedLineman, setSelectedLineman] = useState(null);
  const [estimatedHours, setEstimatedHours] = useState("2");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchIssues();
    fetchLinemen();
  }, [filter]);

  const fetchIssues = async () => {
    try {
      setLoading(true);
      const params = filter === "ALL" ? "" : `?status=${filter}`;
      const response = await api.get(`/issues${params}`);
      setIssues(response.data.issues || []);
    } catch (error) {
      console.error("Fetch issues error:", error);
      Alert.alert("Error", "Failed to load issues");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchLinemen = async () => {
    try {
      const response = await api.get("/linemen");
      setLinemen(response.data.linemen || []);
    } catch (error) {
      console.error("Fetch linemen error:", error);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchIssues();
  };

  const openCreatePermitModal = (issue) => {
    if (issue.workPermit) {
      Alert.alert("Info", "Work permit already exists for this issue");
      return;
    }
    setSelectedIssue(issue);
    setShowCreatePermit(true);
  };

  const createPermit = async () => {
    if (!selectedLineman) {
      Alert.alert("Error", "Please select a lineman");
      return;
    }

    try {
      setCreating(true);
      const response = await api.post("/work-permits", {
        issueId: selectedIssue.id,
        linemanId: selectedLineman,
        powerLineId: selectedIssue.powerLineId,
        estimatedHours: parseInt(estimatedHours) || 2,
      });

      Alert.alert("Success", "Work permit created successfully");
      setShowCreatePermit(false);
      fetchIssues();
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

  const getIssueIcon = (type) => {
    switch (type) {
      case "TRANSFORMER":
        return "hardware-chip-outline";
      case "POWER_LINE":
        return "flash-outline";
      case "METER":
        return "speedometer-outline";
      case "POWER_CUT":
        return "power-outline";
      default:
        return "alert-circle-outline";
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "OPEN":
        return "#ef4444";
      case "IN_PROGRESS":
        return "#f59e0b";
      case "RESOLVED":
        return "#10b981";
      default:
        return "#6b7280";
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#1e40af" />
        <Text style={styles.loadingText}>Loading Issues...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {["ALL", "OPEN", "IN_PROGRESS", "RESOLVED"].map((status) => (
            <TouchableOpacity
              key={status}
              style={[
                styles.filterButton,
                filter === status && styles.filterButtonActive,
              ]}
              onPress={() => setFilter(status)}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === status && styles.filterTextActive,
                ]}
              >
                {status.replace("_", " ")}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Issues List */}
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {issues.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="checkmark-done-outline" size={64} color="#9ca3af" />
            <Text style={styles.emptyText}>No {filter.toLowerCase()} issues</Text>
          </View>
        ) : (
          issues.map((issue) => (
            <View key={issue.id} style={styles.issueCard}>
              <View style={styles.issueHeader}>
                <Ionicons
                  name={getIssueIcon(issue.issueType)}
                  size={28}
                  color="#1e40af"
                />
                <View style={styles.issueInfo}>
                  <Text style={styles.issueType}>
                    {issue.issueType.replace("_", " ")}
                  </Text>
                  <Text style={styles.issueVillage}>
                    {issue.village?.name || "Unknown Village"}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(issue.status) },
                  ]}
                >
                  <Text style={styles.statusText}>{issue.status}</Text>
                </View>
              </View>

              <Text style={styles.issueDescription}>{issue.description}</Text>

              <View style={styles.issueFooter}>
                <View style={styles.issueMetadata}>
                  <Ionicons name="person-outline" size={14} color="#6b7280" />
                  <Text style={styles.metadataText}>
                    {issue.reportedBy?.name || "Unknown"}
                  </Text>
                </View>
                <View style={styles.issueMetadata}>
                  <Ionicons name="time-outline" size={14} color="#6b7280" />
                  <Text style={styles.metadataText}>
                    {new Date(issue.createdAt).toLocaleDateString()}
                  </Text>
                </View>
              </View>

              {/* Work Permit Status */}
              {issue.workPermit ? (
                <View style={styles.permitInfo}>
                  <Ionicons name="clipboard-outline" size={16} color="#059669" />
                  <Text style={styles.permitText}>
                    Permit: {issue.workPermit.permitNumber} - {issue.workPermit.status}
                  </Text>
                  <Text style={styles.permitLineman}>
                    Assigned: {issue.workPermit.lineman?.name}
                  </Text>
                </View>
              ) : (
                issue.status === "OPEN" && (
                  <TouchableOpacity
                    style={styles.createPermitButton}
                    onPress={() => openCreatePermitModal(issue)}
                  >
                    <Ionicons name="add-circle-outline" size={20} color="#fff" />
                    <Text style={styles.createPermitText}>Create Permit</Text>
                  </TouchableOpacity>
                )
              )}
            </View>
          ))
        )}
      </ScrollView>

      {/* Create Permit Modal */}
      <Modal
        visible={showCreatePermit}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCreatePermit(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Work Permit</Text>
              <TouchableOpacity onPress={() => setShowCreatePermit(false)}>
                <Ionicons name="close" size={28} color="#1f2937" />
              </TouchableOpacity>
            </View>

            {selectedIssue && (
              <View style={styles.modalBody}>
                <Text style={styles.modalLabel}>Issue Details:</Text>
                <View style={styles.issuePreview}>
                  <Text style={styles.issuePreviewType}>
                    {selectedIssue.issueType.replace("_", " ")}
                  </Text>
                  <Text style={styles.issuePreviewDesc}>
                    {selectedIssue.description}
                  </Text>
                  <Text style={styles.issuePreviewVillage}>
                    Village: {selectedIssue.village?.name}
                  </Text>
                </View>

                <Text style={styles.modalLabel}>Assign Lineman:</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={selectedLineman}
                    onValueChange={(value) => setSelectedLineman(value)}
                    style={styles.picker}
                  >
                    <Picker.Item label="Select Lineman..." value={null} />
                    {linemen.map((lineman) => (
                      <Picker.Item
                        key={lineman.id}
                        label={`${lineman.name} (${lineman.phone})`}
                        value={lineman.id}
                      />
                    ))}
                  </Picker>
                </View>

                <Text style={styles.modalLabel}>Estimated Hours:</Text>
                <TextInput
                  style={styles.input}
                  value={estimatedHours}
                  onChangeText={setEstimatedHours}
                  keyboardType="numeric"
                  placeholder="Enter hours"
                />

                <TouchableOpacity
                  style={[styles.submitButton, creating && styles.submitButtonDisabled]}
                  onPress={createPermit}
                  disabled={creating}
                >
                  {creating ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <>
                      <Ionicons name="checkmark-circle" size={20} color="#fff" />
                      <Text style={styles.submitButtonText}>Create Permit</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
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
  filterContainer: {
    backgroundColor: "#fff",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: "#f3f4f6",
  },
  filterButtonActive: {
    backgroundColor: "#1e40af",
  },
  filterText: {
    fontSize: 14,
    color: "#6b7280",
    fontWeight: "600",
  },
  filterTextActive: {
    color: "#fff",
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
  issueCard: {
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
  issueHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  issueInfo: {
    flex: 1,
    marginLeft: 12,
  },
  issueType: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1f2937",
  },
  issueVillage: {
    fontSize: 14,
    color: "#6b7280",
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  issueDescription: {
    fontSize: 15,
    color: "#4b5563",
    lineHeight: 22,
    marginBottom: 12,
  },
  issueFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  issueMetadata: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metadataText: {
    fontSize: 13,
    color: "#6b7280",
  },
  permitInfo: {
    backgroundColor: "#d1fae5",
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  permitText: {
    fontSize: 14,
    color: "#065f46",
    fontWeight: "600",
    marginTop: 4,
  },
  permitLineman: {
    fontSize: 13,
    color: "#059669",
    marginTop: 4,
  },
  createPermitButton: {
    backgroundColor: "#1e40af",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
    gap: 8,
  },
  createPermitText: {
    color: "#fff",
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
    paddingBottom: 32,
    maxHeight: "80%",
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
  modalLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
    marginTop: 16,
  },
  issuePreview: {
    backgroundColor: "#f3f4f6",
    padding: 12,
    borderRadius: 8,
  },
  issuePreviewType: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1f2937",
  },
  issuePreviewDesc: {
    fontSize: 14,
    color: "#4b5563",
    marginTop: 4,
  },
  issuePreviewVillage: {
    fontSize: 13,
    color: "#6b7280",
    marginTop: 4,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    overflow: "hidden",
  },
  picker: {
    height: 50,
  },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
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
});
