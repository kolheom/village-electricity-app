import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import api from "../../services/api";

export default function BroadcastScreen() {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!title.trim() || !message.trim()) {
      return Alert.alert("Validation", "Title and message are required");
    }

    setSending(true);
    try {
      await api.post("/notifications/broadcast", {
        title: title.trim(),
        message: message.trim(),
      });
      Alert.alert("Success", "Broadcast sent to all users");
      setTitle("");
      setMessage("");
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        error.message ||
        "Failed to send broadcast";
      Alert.alert("Error", msg);
    } finally {
      setSending(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="notifications" size={28} color="#fff" />
        <Text style={styles.headerTitle}>Send Broadcast</Text>
        <Text style={styles.headerSubtitle}>Notify all users</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.label}>Title</Text>
        <TextInput
          style={styles.input}
          placeholder="Power outage update"
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>Message</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Enter broadcast message..."
          value={message}
          onChangeText={setMessage}
          multiline
          numberOfLines={4}
        />

        <TouchableOpacity
          style={[styles.sendButton, sending && styles.sendButtonDisabled]}
          onPress={handleSend}
          disabled={sending}
        >
          {sending ? (
            <Text style={styles.sendText}>Sending...</Text>
          ) : (
            <Text style={styles.sendText}>Send Broadcast</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  header: {
    backgroundColor: "#2563eb",
    padding: 24,
    paddingTop: 50,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#fff",
    marginTop: 8,
  },
  headerSubtitle: { fontSize: 13, color: "#dbeafe", marginTop: 4 },
  content: { padding: 16 },
  label: {
    fontSize: 14,
    color: "#64748b",
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  textArea: { height: 120, textAlignVertical: "top" },
  sendButton: {
    marginTop: 20,
    backgroundColor: "#2563eb",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  sendButtonDisabled: { backgroundColor: "#94a3b8" },
  sendText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
