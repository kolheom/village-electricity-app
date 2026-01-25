import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";

// Screens - FIXED IMPORT PATHS (using ../ to go up from navigation folder)
import StationMasterDashboard from "../screens/StationMaster/StationMasterDashboard";
import IssuesScreen from "../screens/StationMaster/IssuesScreen";
import PermitsScreen from "../screens/StationMaster/PermitsScreen";
import LinemenScreen from "../screens/StationMaster/LinemenScreen";
import PowerLinesScreen from "../screens/StationMaster/PowerLinesScreen";
import ProfileScreen from "../screens/ProfileScreen";

const Tab = createBottomTabNavigator();

export default function StationMasterNavigator({ onLogout }) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          switch (route.name) {
            case "Dashboard":
              iconName = focused ? "home" : "home-outline";
              break;
            case "Issues":
              iconName = focused ? "alert-circle" : "alert-circle-outline";
              break;
            case "Permits":
              iconName = focused ? "document-text" : "document-text-outline";
              break;
            case "Linemen":
              iconName = focused ? "people" : "people-outline";
              break;
            case "PowerLines":
              iconName = focused ? "flash" : "flash-outline";
              break;
            case "Profile":
              iconName = focused ? "person" : "person-outline";
              break;
            default:
              iconName = "help-outline";
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: "#2563eb",
        tabBarInactiveTintColor: "#94a3b8",
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#fff",
          borderTopWidth: 1,
          borderTopColor: "#e2e8f0",
          paddingBottom: 8,
          paddingTop: 8,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 10,
        },
      })}
    >
      <Tab.Screen 
        name="Dashboard" 
        component={StationMasterDashboard}
        options={{ tabBarLabel: "Home" }}
      />
      <Tab.Screen name="Issues" component={IssuesScreen} />
      <Tab.Screen name="Permits" component={PermitsScreen} />
      <Tab.Screen 
        name="Linemen" 
        component={LinemenScreen}
        options={{ tabBarLabel: "Team" }}
      />
      <Tab.Screen 
        name="PowerLines" 
        component={PowerLinesScreen}
        options={{ tabBarLabel: "Lines" }}
      />
      <Tab.Screen name="Profile">
        {(props) => <ProfileScreen {...props} onLogout={onLogout} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}
