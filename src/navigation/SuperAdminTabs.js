import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";

import SuperAdminDashboard from "../screens/superadmin/SuperAdminDashboard";
import ManageDistricts from "../screens/superadmin/ManageDistricts";
import ManageAdmins from "../screens/superadmin/ManageAdmins";
import SystemStats from "../screens/superadmin/SystemStats";
import BroadcastScreen from "../screens/superadmin/BroadcastScreen";
import ProfileScreen from "../screens/ProfileScreen";

const Tab = createBottomTabNavigator();

export default function SuperAdminTabs({ onLogout }) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === "Dashboard") {
            iconName = focused ? "grid" : "grid-outline";
          } else if (route.name === "Districts") {
            iconName = focused ? "map" : "map-outline";
          } else if (route.name === "Admins") {
            iconName = focused ? "people" : "people-outline";
          } else if (route.name === "Stats") {
            iconName = focused ? "stats-chart" : "stats-chart-outline";
          } else if (route.name === "Broadcast") {
            iconName = focused ? "notifications" : "notifications-outline";
          } else if (route.name === "Profile") {
            iconName = focused ? "person" : "person-outline";
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: "#2563eb",
        tabBarInactiveTintColor: "#64748b",
        headerShown: false,
        tabBarStyle: {
          paddingBottom: 5,
          height: 60,
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={SuperAdminDashboard} />
      <Tab.Screen name="Districts" component={ManageDistricts} />
      <Tab.Screen name="Admins" component={ManageAdmins} />
      <Tab.Screen name="Stats" component={SystemStats} />
      <Tab.Screen name="Broadcast" component={BroadcastScreen} />
      <Tab.Screen name="Profile">
        {(props) => <ProfileScreen {...props} onLogout={onLogout} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}
