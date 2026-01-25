import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import api from "../../services/api";

export default function StationMasterDashboard({ navigation }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get("/stats/station-master");
      setStats(res.data);
    } catch (error) {
      console.error("Error fetching stats:", error);
      Alert.alert("Error", "Failed to load dashboard data");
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
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="business" size={32} color="#fff" />
        <Text style={styles.headerTitle}>Station Master</Text>
        <Text style={styles.headerSubtitle}>Taluka Control Center</Text>
      </View>

      {/* Quick Stats Grid */}
      <View style={styles.content}>
        <View style={styles.statsGrid}>
          <StatCard
            icon="alert-circle"
            label="Open Issues"
            value={stats?.openIssues || 0}
            color="#ef4444"
          />
          <StatCard
            icon="document-text"
            label="Active Permits"
            value={stats?.activePermits || 0}
            color="#f59e0b"
          />
          <StatCard
            icon="people"
            label="Linemen"
            value={stats?.linemenCount || 0}
            color="#10b981"
          />
          <StatCard
            icon="power"
            label="Lines OFF"
            value={stats?.linesOff || 0}
            color="#6366f1"
          />
        </View>

        {/* Quick Actions */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Quick Actions</Text>
          
          <QuickActionButton
            icon="alert-circle-outline"
            label="View Issues"
            subtitle={`${stats?.openIssues || 0} open issues`}
            color="#ef4444"
            onPress={() => navigation.navigate("Issues")}
          />
          
          <QuickActionButton
            icon="document-text-outline"
            label="Manage Permits"
            subtitle={`${stats?.activePermits || 0} active permits`}
            color="#f59e0b"
            onPress={() => navigation.navigate("Permits")}
          />
          
          <QuickActionButton
            icon="people-outline"
            label="Manage Linemen"
            subtitle={`${stats?.linemenCount || 0} linemen`}
            color="#10b981"
            onPress={() => navigation.navigate("Linemen")}
          />
          
          <QuickActionButton
            icon="flash-outline"
            label="Power Lines"
            subtitle={`${stats?.linesOff || 0} lines OFF`}
            color="#6366f1"
            onPress={() => navigation.navigate("PowerLines")}
          />
        </View>

        {/* Safety Alert */}
        {stats?.linesOff > 0 && (
          <View style={styles.alertCard}>
            <Ionicons name="warning" size={24} color="#f59e0b" />
            <View style={styles.alertContent}>
              <Text style={styles.alertTitle}>Safety Notice</Text>
              <Text style={styles.alertText}>
                {stats.linesOff} power {stats.linesOff === 1 ? 'line is' : 'lines are'} currently OFF for maintenance
              </Text>
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <Ionicons name={icon} size={24} color={color} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function QuickActionButton({ icon, label, subtitle, color, onPress }) {
  return (
    <TouchableOpacity style={styles.actionButton} onPress={onPress}>
      <View style={[styles.actionIconCircle, { backgroundColor: color + "20" }]}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <View style={styles.actionContent}>
        <Text style={styles.actionLabel}>{label}</Text>
        <Text style={styles.actionSubtitle}>{subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#94a3b8" />
    </TouchableOpacity>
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
  content: {
    padding: 16,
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
    textAlign: "center",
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
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  actionIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  actionContent: {
    flex: 1,
  },
  actionLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1e293b",
  },
  actionSubtitle: {
    fontSize: 13,
    color: "#64748b",
    marginTop: 2,
  },
  alertCard: {
    flexDirection: "row",
    backgroundColor: "#fffbeb",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#fcd34d",
  },
  alertContent: {
    flex: 1,
    marginLeft: 12,
  },
  alertTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#92400e",
  },
  alertText: {
    fontSize: 13,
    color: "#78350f",
    marginTop: 4,
  },
});
