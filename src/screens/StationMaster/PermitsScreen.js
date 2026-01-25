import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import api from "../../services/api";

export default function PermitsScreen() {
  const [permits, setPermits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    fetchPermits();
  }, []);

  const fetchPermits = async () => {
    try {
      const res = await api.get("/permits");
      setPermits(res.data?.permits || []);
    } catch (error) {
      console.error("Error fetching permits:", error);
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

  // 🔴 Isolate Power Line (Turn OFF)
  const handleIsolateLine = async (permit) => {
    Alert.alert(
      "⚠️ Isolate Power Line",
      `Turn OFF power for ${permit.powerLine.name}?\n\nThis will cut power to ensure safety before approving the permit.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Turn OFF",
          style: "destructive",
          onPress: async () => {
            setActionLoading(permit.id);
            try {
              await api.put(`/power-lines/${permit.powerLineId}/status`, {
                status: "OFF",
              });
              Alert.alert("Success", "Power line isolated (OFF)");
              fetchPermits();
            } catch (error) {
              Alert.alert(
                "Error",
                error.response?.data?.message || "Failed to isolate line"
              );
            } finally {
              setActionLoading(null);
            }
          },
        },
      ]
    );
  };

  // ✅ Approve Permit (After line is OFF)
  const handleApprovePermit = async (permit) => {
    if (permit.powerLine.status === "ON") {
      Alert.alert(
        "⚠️ Safety Alert",
        "Cannot approve permit - Power line is still ON!\n\nPlease isolate power first.",
        [{ text: "OK" }]
      );
      return;
    }

    Alert.alert(
      "Approve Permit",
      `Approve permit for ${permit.lineman.name}?\n\nPower is safely OFF. Lineman can start work.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Approve",
          onPress: async () => {
            setActionLoading(permit.id);
            try {
              await api.put(`/permits/${permit.id}/approve`);
              Alert.alert("Success", "Permit approved successfully");
              fetchPermits();
            } catch (error) {
              Alert.alert(
                "Error",
                error.response?.data?.message || "Failed to approve permit"
              );
            } finally {
              setActionLoading(null);
            }
          },
        },
      ]
    );
  };

  // 🟢 Restore Power (After work is complete)
  const handleRestorePower = async (permit) => {
    if (permit.status !== "COMPLETED") {
      Alert.alert(
        "⚠️ Safety Alert",
        "Cannot restore power - Work is not completed yet!\n\nWait for lineman to complete work.",
        [{ text: "OK" }]
      );
      return;
    }

    Alert.alert(
      "Restore Power",
      `Turn ON power for ${permit.powerLine.name}?\n\nWork is completed. Safe to restore power.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Turn ON",
          onPress: async () => {
            setActionLoading(permit.id);
            try {
              await api.put(`/powerlines/${permit.powerLineId}/status`, {
                status: "ON",
              });
              Alert.alert("Success", "Power restored successfully");
              fetchPermits();
            } catch (error) {
              Alert.alert(
                "Error",
                error.response?.data?.message || "Failed to restore power"
              );
            } finally {
              setActionLoading(null);
            }
          },
        },
      ]
    );
  };

  const renderPermit = ({ item }) => {
    const isPending = item.status === "PENDING";
    const isApproved = item.status === "APPROVED";
    const isCompleted = item.status === "COMPLETED";
    const isLineOn = item.powerLine.status === "ON";

    return (
      <View style={styles.permitCard}>
        {/* Header */}
        <View style={styles.permitHeader}>
          <View>
            <Text style={styles.permitNumber}>{item.permitNumber}</Text>
            <Text style={styles.issueType}>
              {item.issue.issueType} • {item.issue.village.name}
            </Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getPermitStatusColor(item.status) },
            ]}
          >
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
        </View>

        {/* Lineman Info */}
        <View style={styles.infoRow}>
          <Ionicons name="person" size={16} color="#64748b" />
          <Text style={styles.infoText}>{item.lineman.name}</Text>
          <Text style={styles.infoLabel}>• {item.lineman.phone}</Text>
        </View>

        {/* Power Line Status */}
        <View style={styles.infoRow}>
          <Ionicons
            name="flash"
            size={16}
            color={isLineOn ? "#10b981" : "#ef4444"}
          />
          <Text style={styles.infoText}>{item.powerLine.name}</Text>
          <View
            style={[
              styles.lineStatusBadge,
              { backgroundColor: isLineOn ? "#dcfce7" : "#fee2e2" },
            ]}
          >
            <Text
              style={[
                styles.lineStatusText,
                { color: isLineOn ? "#166534" : "#991b1b" },
              ]}
            >
              {item.powerLine.status}
            </Text>
          </View>
        </View>

        {/* Time Info */}
        <View style={styles.timeInfo}>
          <Text style={styles.timeLabel}>
            Created: {formatDateTime(item.createdAt)}
          </Text>
          {item.approvedAt && (
            <Text style={styles.timeLabel}>
              Approved: {formatDateTime(item.approvedAt)}
            </Text>
          )}
          {item.workCompletedAt && (
            <Text style={styles.timeLabel}>
              Completed: {formatDateTime(item.workCompletedAt)}
            </Text>
          )}
        </View>

        {/* Completion Notes */}
        {item.completionNotes && (
          <View style={styles.notesContainer}>
            <Text style={styles.notesLabel}>Completion Notes:</Text>
            <Text style={styles.notesText}>{item.completionNotes}</Text>
          </View>
        )}

        {/* Action Buttons */}
        {actionLoading === item.id ? (
          <View style={styles.loadingAction}>
            <ActivityIndicator color="#2563eb" />
            <Text style={styles.loadingActionText}>Processing...</Text>
          </View>
        ) : (
          <View style={styles.actionsContainer}>
            {/* PENDING: Show Isolate button */}
            {isPending && isLineOn && (
              <TouchableOpacity
                style={[styles.actionBtn, styles.isolateBtn]}
                onPress={() => handleIsolateLine(item)}
              >
                <Ionicons name="power" size={18} color="#fff" />
                <Text style={styles.actionBtnText}>Isolate Line (OFF)</Text>
              </TouchableOpacity>
            )}

            {/* PENDING: Show Approve button (only if line is OFF) */}
            {isPending && !isLineOn && (
              <TouchableOpacity
                style={[styles.actionBtn, styles.approveBtn]}
                onPress={() => handleApprovePermit(item)}
              >
                <Ionicons name="checkmark-circle" size={18} color="#fff" />
                <Text style={styles.actionBtnText}>Approve Permit</Text>
              </TouchableOpacity>
            )}

            {/* APPROVED: Show waiting message */}
            {isApproved && (
              <View style={styles.waitingMessage}>
                <Ionicons name="time" size={18} color="#f59e0b" />
                <Text style={styles.waitingText}>
                  Waiting for lineman to complete work...
                </Text>
              </View>
            )}

            {/* COMPLETED: Show Restore Power button */}
            {isCompleted && !isLineOn && (
              <TouchableOpacity
                style={[styles.actionBtn, styles.restoreBtn]}
                onPress={() => handleRestorePower(item)}
              >
                <Ionicons name="flash" size={18} color="#fff" />
                <Text style={styles.actionBtnText}>Restore Power (ON)</Text>
              </TouchableOpacity>
            )}

            {/* COMPLETED & Line ON: Show success message */}
            {isCompleted && isLineOn && (
              <View style={styles.successMessage}>
                <Ionicons name="checkmark-circle" size={18} color="#10b981" />
                <Text style={styles.successText}>✅ Work completed & power restored</Text>
              </View>
            )}
          </View>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading permits...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="document-text" size={32} color="#fff" />
        <Text style={styles.headerTitle}>Work Permits</Text>
        <Text style={styles.headerSubtitle}>
          {permits.length} total permit{permits.length !== 1 ? "s" : ""}
        </Text>
      </View>

      {/* Permits List */}
      <FlatList
        data={permits}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderPermit}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="document-outline" size={64} color="#cbd5e1" />
            <Text style={styles.emptyText}>No permits yet</Text>
          </View>
        }
      />
    </View>
  );
}

// Helper functions
const getPermitStatusColor = (status) => {
  switch (status) {
    case "PENDING":
      return "#fef3c7";
    case "APPROVED":
      return "#dbeafe";
    case "COMPLETED":
      return "#dcfce7";
    default:
      return "#f1f5f9";
  }
};

const formatDateTime = (dateStr) => {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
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
  permitCard: {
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
  permitHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  permitNumber: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1e293b",
  },
  issueType: {
    fontSize: 13,
    color: "#64748b",
    marginTop: 4,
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
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: "#1e293b",
    fontWeight: "500",
  },
  infoLabel: {
    fontSize: 13,
    color: "#64748b",
  },
  lineStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginLeft: "auto",
  },
  lineStatusText: {
    fontSize: 11,
    fontWeight: "700",
  },
  timeInfo: {
    backgroundColor: "#f8fafc",
    padding: 10,
    borderRadius: 8,
    marginTop: 8,
    marginBottom: 12,
  },
  timeLabel: {
    fontSize: 12,
    color: "#64748b",
    marginBottom: 4,
  },
  notesContainer: {
    backgroundColor: "#f0fdf4",
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  notesLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#166534",
    marginBottom: 4,
  },
  notesText: {
    fontSize: 13,
    color: "#15803d",
  },
  actionsContainer: {
    gap: 8,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  isolateBtn: {
    backgroundColor: "#ef4444",
  },
  approveBtn: {
    backgroundColor: "#10b981",
  },
  restoreBtn: {
    backgroundColor: "#2563eb",
  },
  actionBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  waitingMessage: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fffbeb",
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  waitingText: {
    flex: 1,
    fontSize: 13,
    color: "#92400e",
  },
  successMessage: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#dcfce7",
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  successText: {
    flex: 1,
    fontSize: 13,
    color: "#166534",
    fontWeight: "500",
  },
  loadingAction: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    gap: 8,
  },
  loadingActionText: {
    fontSize: 14,
    color: "#64748b",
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
});
