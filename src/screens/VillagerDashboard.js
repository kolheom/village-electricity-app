import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  Alert,
} from "react-native";
import api from "../services/api";

export default function VillagerDashboard() {
  const [issues, setIssues] = useState([]);
  const [powerLines, setPowerLines] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch issues
      const issuesRes = await api.get("/issues/my");
      setIssues(issuesRes.data);

      // Try to fetch powerlines, but don't fail if endpoint doesn't exist
      try {
        const powerLinesRes = await api.get("/power-lines");
        setPowerLines(powerLinesRes.data);
      } catch (powerLineError) {
        if (powerLineError.response?.status === 404) {
          console.log("Powerlines endpoint not available");
          setPowerLines([]);
        } else {
          throw powerLineError;
        }
      }
    } catch (error) {
      console.error("Dashboard Error:", error.response?.data || error.message);
      
      // Handle 401 - token expired
      if (error.response?.status === 401) {
        Alert.alert(
          "Session Expired",
          "Please login again",
          [
            {
              text: "OK",
              onPress: async () => {
                await AsyncStorage.removeItem("token");
                await AsyncStorage.removeItem("user");
                // Navigation will be handled by auth state
              },
            },
          ]
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={fetchData} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>Village Electricity System</Text>
        <Text style={styles.subtitle}>Dashboard</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>My Reported Issues</Text>
        {issues.length === 0 ? (
          <Text style={styles.emptyText}>No issues reported yet</Text>
        ) : (
          issues.map((issue) => (
            <View key={issue.id} style={styles.issueItem}>
              <Text style={styles.issueType}>{issue.issueType}</Text>
              <Text style={styles.issueDesc}>{issue.description}</Text>
              <Text style={[styles.status, styles[issue.status.toLowerCase()]]}>
                {issue.status}
              </Text>
            </View>
          ))
        )}
      </View>

      {powerLines.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Power Lines</Text>
          {powerLines.map((line) => (
            <View key={line.id} style={styles.powerLineItem}>
              <Text style={styles.lineName}>{line.name}</Text>
              <Text style={styles.lineStatus}>{line.status}</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f1f5f9",
  },
  header: {
    padding: 20,
    paddingTop: 40,
    backgroundColor: "#2563eb",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
  },
  subtitle: {
    fontSize: 16,
    color: "#dbeafe",
    marginTop: 4,
  },
  card: {
    backgroundColor: "#fff",
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 12,
  },
  emptyText: {
    color: "#94a3b8",
    fontStyle: "italic",
    textAlign: "center",
    paddingVertical: 20,
  },
  issueItem: {
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    paddingVertical: 12,
  },
  issueType: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
  },
  issueDesc: {
    fontSize: 14,
    color: "#64748b",
    marginTop: 4,
  },
  status: {
    fontSize: 12,
    fontWeight: "600",
    marginTop: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: "flex-start",
  },
  open: {
    backgroundColor: "#fef3c7",
    color: "#92400e",
  },
  in_progress: {
    backgroundColor: "#dbeafe",
    color: "#1e40af",
  },
  resolved: {
    backgroundColor: "#dcfce7",
    color: "#166534",
  },
  powerLineItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  lineName: {
    fontSize: 16,
    color: "#1e293b",
  },
  lineStatus: {
    fontSize: 14,
    color: "#16a34a",
    fontWeight: "600",
  },
});