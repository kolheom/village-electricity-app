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

export default function PowerLinesScreen() {
  const [powerLines, setPowerLines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    fetchPowerLines();
  }, []);

  const fetchPowerLines = async () => {
    try {
      const res = await api.get("/power-lines/taluka");
      setPowerLines(res.data || []);
    } catch (error) {
      console.error("Error fetching power lines:", error);
      Alert.alert("Error", "Failed to load power lines");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchPowerLines();
  };

  const handleTogglePower = async (powerLine) => {
    const newStatus = powerLine.status === "ON" ? "OFF" : "ON";
    const action = newStatus === "OFF" ? "Isolate" : "Restore";
    const icon = newStatus === "OFF" ? "⚠️" : "✅";

    Alert.alert(
      `${icon} ${action} Power`,
      `${action} power for ${powerLine.name}?\n\nVillage: ${powerLine.village.name}\nCurrent Status: ${powerLine.status}`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: action,
          style: newStatus === "OFF" ? "destructive" : "default",
          onPress: async () => {
            setActionLoading(powerLine.id);
            try {
              await api.put(`/power-lines/${powerLine.id}/status`, {
                status: newStatus,
              });
              Alert.alert(
                "Success",
                `Power ${newStatus === "OFF" ? "isolated" : "restored"} successfully`
              );
              fetchPowerLines();
            } catch (error) {
              const errorMsg =
                error.response?.data?.message || "Failed to update power line";
              Alert.alert("Error", errorMsg);
            } finally {
              setActionLoading(null);
            }
          },
        },
      ]
    );
  };

  const renderPowerLine = ({ item }) => {
    const isOn = item.status === "ON";
    const isLoading = actionLoading === item.id;

    return (
      <View style={styles.powerLineCard}>
        <View style={styles.powerLineHeader}>
          <View style={styles.powerLineLeft}>
            <View
              style={[
                styles.statusIndicator,
                { backgroundColor: isOn ? "#10b981" : "#ef4444" },
              ]}
            />
            <View style={styles.powerLineInfo}>
              <Text style={styles.powerLineName}>{item.name}</Text>
              <Text style={styles.villageName}>{item.village.name}</Text>
            </View>
          </View>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: isOn ? "#dcfce7" : "#fee2e2" },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                { color: isOn ? "#166534" : "#991b1b" },
              ]}
            >
              {item.status}
            </Text>
          </View>
        </View>

        {/* Toggle Button */}
        {isLoading ? (
          <View style={styles.loadingAction}>
            <ActivityIndicator color="#2563eb" />
            <Text style={styles.loadingText}>Processing...</Text>
          </View>
        ) : (
          <TouchableOpacity
            style={[
              styles.toggleBtn,
              isOn ? styles.isolateBtn : styles.restoreBtn,
            ]}
            onPress={() => handleTogglePower(item)}
          >
            <Ionicons
              name={isOn ? "power" : "flash"}
              size={18}
              color="#fff"
            />
            <Text style={styles.toggleBtnText}>
              {isOn ? "Isolate (Turn OFF)" : "Restore (Turn ON)"}
            </Text>
          </TouchableOpacity>
        )}

        {/* Warning for OFF status */}
        {!isOn && (
          <View style={styles.warningContainer}>
            <Ionicons name="warning" size={16} color="#f59e0b" />
            <Text style={styles.warningText}>
              Power is isolated. Safe for maintenance work.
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
        <Text style={styles.loadingMainText}>Loading power lines...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="flash" size={32} color="#fff" />
        <Text style={styles.headerTitle}>Power Lines</Text>
        <Text style={styles.headerSubtitle}>
          {powerLines.filter((pl) => pl.status === "OFF").length} line
          {powerLines.filter((pl) => pl.status === "OFF").length !== 1 ? "s" : ""} OFF
        </Text>
      </View>

      {/* Power Lines List */}
      <FlatList
        data={powerLines}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderPowerLine}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="flash-outline" size={64} color="#cbd5e1" />
            <Text style={styles.emptyText}>No power lines found</Text>
          </View>
        }
      />

      {/* Safety Info Card */}
      <View style={styles.safetyCard}>
        <Ionicons name="information-circle" size={20} color="#2563eb" />
        <Text style={styles.safetyText}>
          Always isolate power before approving work permits
        </Text>
      </View>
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
  loadingMainText: {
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
    paddingBottom: 100,
  },
  powerLineCard: {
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
  powerLineHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  powerLineLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  powerLineInfo: {
    flex: 1,
  },
  powerLineName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
  },
  villageName: {
    fontSize: 13,
    color: "#64748b",
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "700",
  },
  toggleBtn: {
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
  restoreBtn: {
    backgroundColor: "#10b981",
  },
  toggleBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  loadingAction: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    gap: 8,
  },
  loadingText: {
    fontSize: 14,
    color: "#64748b",
  },
  warningContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fffbeb",
    padding: 10,
    borderRadius: 8,
    marginTop: 12,
    gap: 8,
  },
  warningText: {
    flex: 1,
    fontSize: 12,
    color: "#92400e",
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
  safetyCard: {
    position: "absolute",
    bottom: 16,
    left: 16,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#eff6ff",
    padding: 12,
    borderRadius: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: "#bfdbfe",
  },
  safetyText: {
    flex: 1,
    fontSize: 13,
    color: "#1e40af",
    fontWeight: "500",
  },
});
