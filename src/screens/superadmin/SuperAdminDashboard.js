import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import api from "../../services/api";

export default function SuperAdminDashboard({ navigation }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get("/stats/system");
      setStats(res.data);
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchStats();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="shield-checkmark" size={32} color="#fff" />
        <Text style={styles.headerTitle}>SuperAdmin Dashboard</Text>
        <Text style={styles.headerSubtitle}>System Overview</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Quick Stats Grid */}
        <View style={styles.statsGrid}>
          <StatCard
            icon="people"
            label="Total Users"
            value={stats?.totalUsers || 0}
            color="#3b82f6"
          />
          <StatCard
            icon="map"
            label="Districts"
            value={stats?.totalDistricts || 0}
            color="#10b981"
          />
          <StatCard
            icon="business"
            label="Talukas"
            value={stats?.totalTalukas || 0}
            color="#f59e0b"
          />
          <StatCard
            icon="location"
            label="Villages"
            value={stats?.totalVillages || 0}
            color="#8b5cf6"
          />
        </View>

        {/* Users by Role */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Users by Role</Text>
          <RoleRow label="Admins" count={stats?.adminCount || 0} />
          <RoleRow
            label="Station Masters"
            count={stats?.stationMasterCount || 0}
          />
          <RoleRow label="Linemen" count={stats?.linemanCount || 0} />
          <RoleRow label="Villagers" count={stats?.villagerCount || 0} />
        </View>

        {/* Issues Overview */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Issues Overview</Text>
          <IssueRow
            label="Open Issues"
            count={stats?.openIssues || 0}
            color="#ef4444"
          />
          <IssueRow
            label="In Progress"
            count={stats?.inProgressIssues || 0}
            color="#f59e0b"
          />
          <IssueRow
            label="Resolved"
            count={stats?.resolvedIssues || 0}
            color="#10b981"
          />
        </View>

        {/* Quick Actions */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Quick Actions</Text>

          <QuickActionButton
            icon="add-circle"
            label="Create District"
            onPress={() => navigation.navigate("Districts")}
          />

          <QuickActionButton
            icon="person-add"
            label="Create Admin"
            onPress={() => navigation.navigate("Admins")}
          />

          <QuickActionButton
            icon="notifications"
            label="Send Broadcast"
            onPress={() => navigation.navigate("Broadcast")}
          />
        </View>
      </ScrollView>
    </View>
  );
}

// Stat Card Component
function StatCard({ icon, label, value, color }) {
  return (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <Ionicons name={icon} size={24} color={color} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

// Role Row Component
function RoleRow({ label, count }) {
  return (
    <View style={styles.roleRow}>
      <Text style={styles.roleLabel}>{label}</Text>
      <Text style={styles.roleCount}>{count}</Text>
    </View>
  );
}

// Issue Row Component
function IssueRow({ label, count, color }) {
  return (
    <View style={styles.issueRow}>
      <View style={styles.issueLeft}>
        <View style={[styles.issueDot, { backgroundColor: color }]} />
        <Text style={styles.issueLabel}>{label}</Text>
      </View>
      <Text style={[styles.issueCount, { color }]}>{count}</Text>
    </View>
  );
}

// Quick Action Button
function QuickActionButton({ icon, label, onPress }) {
  return (
    <TouchableOpacity style={styles.actionButton} onPress={onPress}>
      <Ionicons name={icon} size={20} color="#2563eb" />
      <Text style={styles.actionLabel}>{label}</Text>
      <Ionicons name="chevron-forward" size={20} color="#94a3b8" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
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
  content: {
    padding: 16,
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
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    minWidth: "47%",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    borderLeftWidth: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  statValue: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1e293b",
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 4,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 12,
  },
  roleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  roleLabel: {
    fontSize: 14,
    color: "#64748b",
  },
  roleCount: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1e293b",
  },
  issueRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  issueLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  issueDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  issueLabel: {
    fontSize: 14,
    color: "#64748b",
  },
  issueCount: {
    fontSize: 16,
    fontWeight: "600",
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  actionLabel: {
    flex: 1,
    fontSize: 15,
    color: "#1e293b",
    marginLeft: 12,
    fontWeight: "500",
  },
});
