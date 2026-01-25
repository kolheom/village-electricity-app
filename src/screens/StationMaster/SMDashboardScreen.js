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
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import api from "../../services/api";

export default function SMDashboardScreen({ navigation }) {
  const [stats, setStats] = useState({
    openIssues: 0,
    activePermits: 0,
    linemenCount: 0,
    linesOff: 0,
  });
  const [recentIssues, setRecentIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch stats
      const statsRes = await api.get("/stats/station-master");
      setStats(statsRes.data);

      // Fetch recent issues (top 5)
      const issuesRes = await api.get("/issues?limit=5&status=OPEN");
      setRecentIssues(issuesRes.data.issues || []);
      
    } catch (error) {
      console.error("Dashboard fetch error:", error);
      Alert.alert("Error", "Failed to load dashboard data");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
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
        <Text style={styles.loadingText}>Loading Dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <TouchableOpacity
          style={[styles.statCard, { backgroundColor: "#fee2e2" }]}
          onPress={() => navigation.navigate("Issues")}
        >
          <Ionicons name="alert-circle" size={32} color="#dc2626" />
          <Text style={styles.statNumber}>{stats.openIssues}</Text>
          <Text style={styles.statLabel}>Open Issues</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.statCard, { backgroundColor: "#dbeafe" }]}
          onPress={() => navigation.navigate("Permits")}
        >
          <Ionicons name="clipboard" size={32} color="#2563eb" />
          <Text style={styles.statNumber}>{stats.activePermits}</Text>
          <Text style={styles.statLabel}>Active Permits</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.statCard, { backgroundColor: "#fef3c7" }]}
          onPress={() => navigation.navigate("Linemen")}
        >
          <Ionicons name="people" size={32} color="#d97706" />
          <Text style={styles.statNumber}>{stats.linemenCount}</Text>
          <Text style={styles.statLabel}>Linemen</Text>
        </TouchableOpacity>

        <View style={[styles.statCard, { backgroundColor: "#e0e7ff" }]}>
          <Ionicons name="power" size={32} color="#4f46e5" />
          <Text style={styles.statNumber}>{stats.linesOff}</Text>
          <Text style={styles.statLabel}>Lines OFF</Text>
        </View>
      </View>

      {/* Recent Issues */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Issues</Text>
          <TouchableOpacity onPress={() => navigation.navigate("Issues")}>
            <Text style={styles.seeAllText}>See All →</Text>
          </TouchableOpacity>
        </View>

        {recentIssues.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="checkmark-circle-outline" size={48} color="#10b981" />
            <Text style={styles.emptyText}>No Open Issues! 🎉</Text>
          </View>
        ) : (
          recentIssues.map((issue) => (
            <TouchableOpacity
              key={issue.id}
              style={styles.issueCard}
              onPress={() => navigation.navigate("Issues", { issueId: issue.id })}
            >
              <View style={styles.issueHeader}>
                <Ionicons
                  name={getIssueIcon(issue.issueType)}
                  size={24}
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
              <Text style={styles.issueDescription} numberOfLines={2}>
                {issue.description}
              </Text>
              <Text style={styles.issueDate}>
                {new Date(issue.createdAt).toLocaleString()}
              </Text>
            </TouchableOpacity>
          ))
        )}
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate("Issues")}
          >
            <Ionicons name="add-circle" size={24} color="#fff" />
            <Text style={styles.actionText}>Create Permit</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: "#059669" }]}
            onPress={() => navigation.navigate("Linemen")}
          >
            <Ionicons name="person-add" size={24} color="#fff" />
            <Text style={styles.actionText}>Manage Linemen</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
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
    backgroundColor: "#f3f4f6",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#6b7280",
  },
  statsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: "45%",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: "bold",
    marginTop: 8,
    color: "#1f2937",
  },
  statLabel: {
    fontSize: 14,
    color: "#6b7280",
    marginTop: 4,
  },
  section: {
    padding: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1f2937",
  },
  seeAllText: {
    fontSize: 14,
    color: "#2563eb",
    fontWeight: "600",
  },
  emptyState: {
    alignItems: "center",
    padding: 32,
    backgroundColor: "#fff",
    borderRadius: 12,
  },
  emptyText: {
    marginTop: 12,
    fontSize: 16,
    color: "#6b7280",
  },
  issueCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  issueHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  issueInfo: {
    flex: 1,
    marginLeft: 12,
  },
  issueType: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1f2937",
  },
  issueVillage: {
    fontSize: 14,
    color: "#6b7280",
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  issueDescription: {
    fontSize: 14,
    color: "#4b5563",
    marginBottom: 8,
  },
  issueDate: {
    fontSize: 12,
    color: "#9ca3af",
  },
  actionsContainer: {
    flexDirection: "row",
    gap: 12,
    marginTop: 12,
  },
  actionButton: {
    flex: 1,
    backgroundColor: "#1e40af",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  actionText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
