import { View, Text, StyleSheet } from "react-native";

export default function IssueCard({ issue }) {
  const statusColor =
    issue.status === "OPEN"
      ? "#E53935"
      : issue.status === "IN_PROGRESS"
      ? "#FB8C00"
      : "#43A047";

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{issue.description}</Text>

      <View style={styles.row}>
        <Text style={[styles.status, { color: statusColor }]}>
          {issue.status}
        </Text>
        <Text style={styles.date}>
          {new Date(issue.createdAt).toDateString()}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 3,
  },
  title: { fontSize: 16, fontWeight: "600", color: "#263238" },
  row: {
    marginTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  status: { fontWeight: "bold" },
  date: { color: "#777" },
});
