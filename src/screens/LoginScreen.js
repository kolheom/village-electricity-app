import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { CommonActions } from "@react-navigation/native";
import api from "../services/api";

export default function LoginScreen({ navigation, onLogin }) {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

 const handleLogin = async () => {
  const trimmedPhone = phone.trim();
  const trimmedPassword = password.trim();

  if (!trimmedPhone || !trimmedPassword) {
    return Alert.alert("Error", "All fields are required");
  }

  try {
    const res = await api.post("/auth/login", {
      phone: trimmedPhone,
      password: trimmedPassword,
    });

    const { token, user } = res.data;

    const storedUser = {
      id: user.id,
      name: user.name,
      role: user.role,
      districtId: user.districtId,
      talukaId: user.talukaId,
      villageId: user.villageId,
    };

    await AsyncStorage.setItem("token", token);
    await AsyncStorage.setItem("user", JSON.stringify(storedUser));

    if (onLogin) {
      await onLogin(); // this runs checkAuth -> sets isAuth(true)
    }
    // No reset / navigate needed here
  } catch (err) {
    Alert.alert(
      "Login Failed",
      err.response?.data?.message || "Invalid credentials"
    );
  }
};


  return (
    <View style={styles.container}>
      <Text style={styles.title}>Village Electricity System</Text>
      <Text style={styles.subtitle}>Login</Text>

      <TextInput
        placeholder="Phone Number"
        keyboardType="phone-pad"
        value={phone}
        onChangeText={setPhone}
        style={styles.input}
        autoCapitalize="none"
        autoCorrect={false}
      />

      <TextInput
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        style={styles.input}
        autoCapitalize="none"
        autoCorrect={false}
      />

      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Login</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("Register")}>
        <Text style={styles.link}>
          Don't have an account? <Text style={styles.linkBold}>Register</Text>
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f1f5f9",
    justifyContent: "center",
    padding: 24,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    color: "#1e293b",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 20,
    textAlign: "center",
    color: "#475569",
    marginBottom: 30,
  },
  input: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#cbd5e1",
  },
  button: {
    backgroundColor: "#2563eb",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  link: {
    marginTop: 18,
    textAlign: "center",
    color: "#475569",
  },
  linkBold: {
    color: "#2563eb",
    fontWeight: "bold",
  },
});
