import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  Image, 
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator
} from "react-native";
import { useState, useEffect } from "react";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import api from "../services/api";

export default function ReportIssue() {
  const [description, setDescription] = useState("");
  const [issueType, setIssueType] = useState("POWER_OUTAGE");
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [powerLines, setPowerLines] = useState([]);
  const [selectedPowerLine, setSelectedPowerLine] = useState(null);
  const [villageId, setVillageId] = useState(null);
  const [fetchingPowerLines, setFetchingPowerLines] = useState(true);

  useEffect(() => {
    loadUserData();
    fetchPowerLines();
  }, []);

  const loadUserData = async () => {
    try {
      const userData = await AsyncStorage.getItem("user");
      if (userData) {
        const user = JSON.parse(userData);
        setVillageId(user.villageId);
      }
    } catch (error) {
      console.error("Error loading user data:", error);
    }
  };

  const fetchPowerLines = async () => {
    try {
      const res = await api.get("/powerlines");
      setPowerLines(res.data);
      if (res.data.length > 0) {
        setSelectedPowerLine(res.data[0].id);
      }
    } catch (error) {
      console.error("Error fetching powerlines:", error);
      Alert.alert("Error", "Failed to load power lines");
    } finally {
      setFetchingPowerLines(false);
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== "granted") {
      Alert.alert("Permission needed", "Please allow access to your photos");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      allowsEditing: true,
      aspect: [4, 3],
    });

    if (!result.canceled) {
      setImage(result.assets[0]);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    
    if (status !== "granted") {
      Alert.alert("Permission needed", "Please allow access to your camera");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.7,
      allowsEditing: true,
      aspect: [4, 3],
    });

    if (!result.canceled) {
      setImage(result.assets[0]);
    }
  };

  const showImageOptions = () => {
    Alert.alert(
      "Add Photo",
      "Choose an option",
      [
        { text: "Take Photo", onPress: takePhoto },
        { text: "Choose from Gallery", onPress: pickImage },
        { text: "Cancel", style: "cancel" }
      ]
    );
  };

  const submitIssue = async () => {
    if (!description.trim()) {
      Alert.alert("Error", "Please describe the issue");
      return;
    }

    if (!selectedPowerLine) {
      Alert.alert("Error", "Please select a power line");
      return;
    }

    if (!villageId) {
      Alert.alert("Error", "Village information not found");
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append("issueType", issueType);
    formData.append("description", description.trim());
    formData.append("powerLineId", selectedPowerLine);
    formData.append("villageId", villageId);

    if (image) {
      const filename = image.uri.split('/').pop();
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : 'image/jpeg';

      formData.append("image", {
        uri: image.uri,
        name: filename,
        type: type,
      });
    }

    try {
      await api.post("/issues", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      
      Alert.alert(
        "Success",
        "Issue reported successfully. Our team will look into it.",
        [{ text: "OK", onPress: resetForm }]
      );
    } catch (error) {
      console.error("Submit error:", error);
      Alert.alert(
        "Error", 
        error.response?.data?.message || "Failed to report issue. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setDescription("");
    setImage(null);
    setIssueType("POWER_OUTAGE");
    if (powerLines.length > 0) {
      setSelectedPowerLine(powerLines[0].id);
    }
  };

  const issueTypes = [
    { value: "POWER_OUTAGE", label: "Power Outage", icon: "flash-off" },
    { value: "TRANSFORMER", label: "Transformer", icon: "hardware-chip" },
    { value: "METER", label: "Meter Issue", icon: "speedometer" },
    { value: "WIRE_DAMAGE", label: "Wire Damage", icon: "git-network" },
  ];

  if (fetchingPowerLines) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="alert-circle" size={32} color="#fff" />
        <Text style={styles.headerTitle}>Report an Issue</Text>
        <Text style={styles.headerSubtitle}>Help us serve you better</Text>
      </View>

      <View style={styles.content}>
        {/* Issue Type Selection */}
        <Text style={styles.sectionLabel}>Issue Type</Text>
        <View style={styles.typeGrid}>
          {issueTypes.map((type) => (
            <TouchableOpacity
              key={type.value}
              style={[
                styles.typeCard,
                issueType === type.value && styles.typeCardActive,
              ]}
              onPress={() => setIssueType(type.value)}
            >
              <Ionicons 
                name={type.icon} 
                size={24} 
                color={issueType === type.value ? "#fff" : "#2563eb"} 
              />
              <Text style={[
                styles.typeLabel,
                issueType === type.value && styles.typeLabelActive
              ]}>
                {type.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Power Line Selection */}
        <Text style={styles.sectionLabel}>Select Power Line</Text>
        {powerLines.length === 0 ? (
          <View style={styles.noPowerLinesCard}>
            <Ionicons name="information-circle" size={24} color="#94a3b8" />
            <Text style={styles.noPowerLinesText}>
              No power lines available
            </Text>
          </View>
        ) : (
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.powerLineScroll}
          >
            {powerLines.map((line) => (
              <TouchableOpacity
                key={line.id}
                style={[
                  styles.powerLineCard,
                  selectedPowerLine === line.id && styles.powerLineCardActive,
                ]}
                onPress={() => setSelectedPowerLine(line.id)}
              >
                <Ionicons 
                  name="flash" 
                  size={20} 
                  color={selectedPowerLine === line.id ? "#fff" : "#2563eb"} 
                />
                <Text style={[
                  styles.powerLineText,
                  selectedPowerLine === line.id && styles.powerLineTextActive
                ]}>
                  {line.name}
                </Text>
                {line.status === "ACTIVE" && (
                  <View style={[
                    styles.statusBadge,
                    selectedPowerLine === line.id && styles.statusBadgeActive
                  ]}>
                    <Text style={[
                      styles.statusText,
                      selectedPowerLine === line.id && styles.statusTextActive
                    ]}>
                      Active
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* Description */}
        <Text style={styles.sectionLabel}>Description</Text>
        <TextInput
          style={styles.input}
          placeholder="Describe the issue in detail..."
          placeholderTextColor="#94a3b8"
          multiline
          numberOfLines={4}
          value={description}
          onChangeText={setDescription}
          textAlignVertical="top"
        />

        {/* Image Section */}
        <Text style={styles.sectionLabel}>Add Photo (Optional)</Text>
        
        {image ? (
          <View style={styles.imageContainer}>
            <Image source={{ uri: image.uri }} style={styles.preview} />
            <TouchableOpacity 
              style={styles.removeImageBtn}
              onPress={() => setImage(null)}
            >
              <Ionicons name="close-circle" size={32} color="#ef4444" />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.changeImageBtn}
              onPress={showImageOptions}
            >
              <Ionicons name="camera" size={20} color="#fff" />
              <Text style={styles.changeImageText}>Change Photo</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity 
            style={styles.addImageCard} 
            onPress={showImageOptions}
          >
            <Ionicons name="camera-outline" size={40} color="#64748b" />
            <Text style={styles.addImageText}>Add Photo</Text>
            <Text style={styles.addImageSubtext}>
              Help us understand the issue better
            </Text>
          </TouchableOpacity>
        )}

        {/* Submit Button */}
        <TouchableOpacity 
          style={[styles.submitBtn, loading && styles.submitBtnDisabled]} 
          onPress={submitIssue}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={24} color="#fff" />
              <Text style={styles.submitText}>Submit Issue</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={styles.footer}>
          <Ionicons name="information-circle-outline" size={16} color="#64748b" />
          <Text style={styles.footerText}>
            Your issue will be reviewed by our team within 24 hours
          </Text>
        </View>
      </View>
    </ScrollView>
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
    alignItems: "center",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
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
    padding: 20,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 12,
    marginTop: 8,
  },
  typeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 16,
  },
  typeCard: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#e2e8f0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  typeCardActive: {
    backgroundColor: "#2563eb",
    borderColor: "#2563eb",
  },
  typeLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1e293b",
    marginTop: 8,
    textAlign: "center",
  },
  typeLabelActive: {
    color: "#fff",
  },
  powerLineScroll: {
    marginBottom: 16,
  },
  powerLineCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginRight: 12,
    minWidth: 150,
    borderWidth: 2,
    borderColor: "#e2e8f0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  powerLineCardActive: {
    backgroundColor: "#2563eb",
    borderColor: "#2563eb",
  },
  powerLineText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1e293b",
    marginTop: 8,
  },
  powerLineTextActive: {
    color: "#fff",
  },
  statusBadge: {
    backgroundColor: "#dcfce7",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 8,
    alignSelf: "flex-start",
  },
  statusBadgeActive: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
  statusText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#166534",
  },
  statusTextActive: {
    color: "#fff",
  },
  noPowerLinesCard: {
    backgroundColor: "#fff",
    padding: 24,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 16,
  },
  noPowerLinesText: {
    fontSize: 14,
    color: "#64748b",
    marginTop: 8,
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    minHeight: 120,
    fontSize: 15,
    color: "#1e293b",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginBottom: 16,
  },
  addImageCard: {
    backgroundColor: "#fff",
    padding: 40,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#e2e8f0",
    borderStyle: "dashed",
    marginBottom: 16,
  },
  addImageText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
    marginTop: 12,
  },
  addImageSubtext: {
    fontSize: 12,
    color: "#94a3b8",
    marginTop: 4,
  },
  imageContainer: {
    position: "relative",
    marginBottom: 16,
  },
  preview: {
    width: "100%",
    height: 250,
    borderRadius: 12,
  },
  removeImageBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "#fff",
    borderRadius: 20,
  },
  changeImageBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#2563eb",
    padding: 12,
    borderRadius: 10,
    marginTop: 12,
    gap: 8,
  },
  changeImageText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  submitBtn: {
    backgroundColor: "#16a34a",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginTop: 8,
    shadowColor: "#16a34a",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  submitBtnDisabled: {
    backgroundColor: "#94a3b8",
    shadowOpacity: 0,
  },
  submitText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    gap: 8,
    paddingBottom: 20,
  },
  footerText: {
    fontSize: 12,
    color: "#64748b",
    textAlign: "center",
    flex: 1,
  },
});