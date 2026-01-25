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
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import api from "../../services/api";

export default function SMPermitsScreen() {
  const [permits, setPermits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPermit, setSelectedPermit] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    fetchPermits();
  }, []);

  const fetchPermits = async () => {
    try {
      setLoading(true);
      const response = await api.get("/work-permits");
      setPermits(response.data.permits || []);
    } catch (error) {
      console.error("Fetch permits error:", error);
      Alert.alert("Error", "Failed to load permits");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchPermits();
  };

  const approvePermit = async (permitId) => {
    try {
      await api.post(`/work-permits/${permitId}/approve`);
      Alert.alert("Success", "Permit approved successfully");
      fetchPermits();
    } catch (error) {
      console.error("Approve permit error:", error);
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to approve permit"
      );
    }
  };

  const isolatePowerLine = async (lineId, lineName) => {
    Alert.alert(
      "Isolate Power Line",
      `Are you sure you want to turn OFF ${lineName}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Isolate (OFF)",
          style: "destructive",
          onPress: async () => {
            try {
              await api.post(`/power-lines/${lineId}/status`, {
                status: "OFF",
              });
              Alert.alert("Success", "Power line isolated successfully");
              fetchPermits();
            } catch (error) {
              console.error("Isolate line error:", error);
              Alert.alert("Error", "Failed to isolate power line");
            }
          },
        },
      ]
    );
  };

  const restorePower = async (lineId, lineName) => {
    Alert.alert(
      "Restore Power",
      `Are you sure you want to turn ON ${lineName}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Restore (ON)",
          onPress: async () => {
            try {
              await api.post(`/power-lines/${lineId}/status`, {
                status: "ON",
              });
              Alert.alert("Success", "Power restored successfully");
              fetchPermits();
            } catch (error) {
              console.error("Restore power error:", error);
              Alert.alert(
                "Error",
                error.response?.data?.message || "Failed to restore power"
              );
            }
          },
        },
      ]
    );
  };

  const openDetails = (permit) => {
    setSelectedPermit(permit);
    setShowDetailsModal(true);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "PENDING":
        return "#f59e0b";
      case "APPROVED":
        return "#3b82f6";
      case "COMPLETED":
        return "#10b981";
      case "REJECTED":
        return "#ef4444";
      default:
        return "#6b7280";
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#1e40af" />
        <Text style={styles.loadingText}>Loading Permits...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {permits.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="document-outline" size={64} color="#9ca3af" />
            <Text style={styles.emptyText}>No work permits yet</Text>
          </View>
        ) : (
          permits.map((permit) => (
            <TouchableOpacity
              key={permit.id}
              style={styles.permitCard}
              onPress={() => openDetails(permit)}
            >
              <View style={styles.permitHeader}>
                <View>
                  <Text style={styles.permitNumber}>{permit.permitNumber}</Text>
                  <Text style={styles.permitIssueType}>
                    {permit.issue?.issueType.replace("_", " ")}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(permit.status) },
                  ]}
                >
                  <Text style={styles.statusText}>{permit.status}</Text>
                </View>
              </View>

              <View style={styles.permitDetails}>
                <View style={styles.detailRow}>
                  <Ionicons name="person-outline" size={16} color="#6b7280" />
                  <Text style={styles.detailText}>
                    {permit.lineman?.name || "Unassigned"}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Ionicons name="location-outline" size={16} color="#6b7280" />
                  <Text style={styles.detailText}>
                    {permit.issue?.village?.name || "Unknown"}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Ionicons
                    name={permit.powerLine?.status === "OFF" ? "power-outline" : "flash"}
                    size={16}
                    color={permit.powerLine?.status === "OFF" ? "#ef4444" : "#10b981"}
                  />
                  <Text style={styles.detailText}>
                    Line Status: {permit.powerLine?.status || "Unknown"}
                  </Text>
                </View>
              </View>

              {/* Action Buttons */}
              <View style={styles.actionsContainer}>
                {permit.status === "PENDING" && permit.powerLine?.status === "OFF" && (
                  <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: "#059669" }]}
                    onPress={() => approvePermit(permit.id)}
                  >
                    <Ionicons name="checkmark-circle" size={18} color="#fff" />
                    <Text style={styles.actionButtonText}>Approve</Text>
                  </TouchableOpacity>
                )}

                {permit.status === "PENDING" && permit.powerLine?.status === "ON" && (
                  <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: "#dc2626" }]}
                    onPress={() =>
                      isolatePowerLine(permit.powerLineId, permit.powerLine?.name)
                    }
                  >
                    <Ionicons name="power" size={18} color="#fff" />
                    <Text style={styles.actionButtonText}>Isolate Line First</Text>
                  </TouchableOpacity>
                )}

                {permit.status === "COMPLETED" && permit.powerLine?.status === "OFF" && (
                  <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: "#3b82f6" }]}
                    onPress={() =>
                      restorePower(permit.powerLineId, permit.powerLine?.name)
                    }
                  >
                    <Ionicons name="flash" size={18} color="#fff" />
                    <Text style={styles.actionButtonText}>Restore Power</Text>
                  </TouchableOpacity>
                )}
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Permit Details Modal */}
      <Modal
        visible={showDetailsModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowDetailsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Permit Details</Text>
              <TouchableOpacity onPress={() => setShowDetailsModal(false)}>
                <Ionicons name="close" size={28} color="#1f2937" />
              </TouchableOpacity>
            </View>

            {selectedPermit && (
              <ScrollView style={styles.modalBody}>
                <View style={styles.detailSection}>
                  <Text style={styles.sectionTitle}>Permit Information</Text>
                  <Text style={styles.detailLabel}>Permit Number:</Text>
                  <Text style={styles.detailValue}>{selectedPermit.permitNumber}</Text>

                  <Text style={styles.detailLabel}>Status:</Text>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: getStatusColor(selectedPermit.status) },
                    ]}
                  >
                    <Text style={styles.statusText}>{selectedPermit.status}</Text>
                  </View>

                  <Text style={styles.detailLabel}>Created:</Text>
                  <Text style={styles.detailValue}>
                    {new Date(selectedPermit.createdAt).toLocaleString()}
                  </Text>

                  {selectedPermit.approvedAt && (
                    <>
                      <Text style={styles.detailLabel}>Approved:</Text>
                      <Text style={styles.detailValue}>
                        {new Date(selectedPermit.approvedAt).toLocaleString()}
                      </Text>
                    </>
                  )}
                </View>

                <View style={styles.detailSection}>
                  <Text style={styles.sectionTitle}>Issue Details</Text>
                  <Text style={styles.detailLabel}>Type:</Text>
                  <Text style={styles.detailValue}>
                    {selectedPermit.issue?.issueType.replace("_", " ")}
                  </Text>

                  <Text style={styles.detailLabel}>Description:</Text>
                  <Text style={styles.detailValue}>
                    {selectedPermit.issue?.description}
                  </Text>

                  <Text style={styles.detailLabel}>Village:</Text>
                  <Text style={styles.detailValue}>
                    {selectedPermit.issue?.village?.name}
                  </Text>
                </View>

                <View style={styles.detailSection}>
                  <Text style={styles.sectionTitle}>Lineman Details</Text>
                  <Text style={styles.detailLabel}>Name:</Text>
                  <Text style={styles.detailValue}>
                    {selectedPermit.lineman?.name}
                  </Text>

                  <Text style={styles.detailLabel}>Phone:</Text>
                  <Text style={styles.detailValue}>
                    {selectedPermit.lineman?.phone}
                  </Text>
                </View>

                <View style={styles.detailSection}>
                  <Text style={styles.sectionTitle}>Power Line Status</Text>
                  <Text style={styles.detailLabel}>Current Status:</Text>
                  <View style={styles.powerStatusContainer}>
                    <Ionicons
                      name={
                        selectedPermit.powerLine?.status === "OFF"
                          ? "power-outline"
                          : "flash"
                      }
                      size={24}
                      color={
                        selectedPermit.powerLine?.status === "OFF"
                          ? "#ef4444"
                          : "#10b981"
                      }
                    />
                    <Text
                      style={[
                        styles.powerStatusText,
                        {
                          color:
                            selectedPermit.powerLine?.status === "OFF"
                              ? "#ef4444"
                              : "#10b981",
                        },
                      ]}
                    >
                      {selectedPermit.powerLine?.status}
                    </Text>
                  </View>
                </View>

                {selectedPermit.completionNotes && (
                  <View style={styles.detailSection}>
                    <Text style={styles.sectionTitle}>Completion Notes</Text>
                    <Text style={styles.detailValue}>
                      {selectedPermit.completionNotes}
                    </Text>
                  </View>
                )}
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
  permitCard: {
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
  permitHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  permitNumber: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1f2937",
  },
  permitIssueType: {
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
  permitDetails: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: "#4b5563",
  },
  actionsContainer: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    borderRadius: 8,
    gap: 6,
  },
  actionButtonText: {
    color: "#fff",
    fontSize: 14,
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
  detailSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1f2937",
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 14,
    color: "#6b7280",
    marginTop: 12,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    color: "#1f2937",
  },
  powerStatusContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
  },
  powerStatusText: {
    fontSize: 18,
    fontWeight: "bold",
  },
});
