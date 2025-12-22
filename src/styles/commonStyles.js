import { StyleSheet } from "react-native";

export const commonStyles = StyleSheet.create({
  containerCenter: {
    flex: 1,
    backgroundColor: "#f8fafc",
    justifyContent: "center",
    padding: 24,
  },

  title: {
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
    color: "#1e293b",
  },

  subtitle: {
    fontSize: 20,
    textAlign: "center",
    marginBottom: 24,
    color: "#334155",
  },

  input: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#cbd5e1",
  },

  primaryButton: {
    backgroundColor: "#2563eb",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },

  primaryButtonText: {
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
