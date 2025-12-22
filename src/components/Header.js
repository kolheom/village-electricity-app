import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const STATUS_BAR_HEIGHT =
  Platform.OS === "android" ? StatusBar.currentHeight : 44;

export default function Header({
  title,
  onBellPress,
  badge = 0,
  onProfilePress,
}) {
  return (
    <View style={[styles.wrapper, { paddingTop: STATUS_BAR_HEIGHT + 10 }]}>
      <View style={styles.container}>
        {/* Title */}
        <Text style={styles.title}>{title}</Text>

        {/* Right Icons */}
        <View style={styles.rightIcons}>
          {/* Notification */}
          <TouchableOpacity
            onPress={onBellPress}
            activeOpacity={0.7}
            style={styles.iconBtn}
          >
            <Ionicons name="notifications-outline" size={26} color="#fff" />

            {badge > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {badge > 9 ? "9+" : badge}
                </Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Profile */}
          <TouchableOpacity
            onPress={onProfilePress}
            activeOpacity={0.7}
            style={styles.iconBtn}
          >
            <Ionicons name="person-circle-outline" size={30} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: "#1E88E5",
  },
  container: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  rightIcons: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconBtn: {
    marginLeft: 14,
    padding: 6, // increases tap area
  },
  badge: {
    position: "absolute",
    top: 2,
    right: 2,
    backgroundColor: "#FF5252",
    borderRadius: 12,
    minWidth: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  badgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "bold",
  },
});
