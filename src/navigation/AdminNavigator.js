import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";

// Import screens
import AdminDashboard from "../screens/admin/AdminDashboard";
import ManageStationMasters from "../screens/admin/ManageStationMasters";
import ManageTalukas from "../screens/admin/ManageTalukas";
import ManageVillages from "../screens/admin/ManageVillages";
import ProfileScreen from "../screens/ProfileScreen";

const Tab = createBottomTabNavigator();

export default function AdminNavigator({ onLogout }) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          switch (route.name) {
            case "Dashboard":
              iconName = focused ? "home" : "home-outline";
              break;
            case "StationMasters":
              iconName = focused ? "people" : "people-outline";
              break;
            case "Talukas":
              iconName = focused ? "map" : "map-outline";
              break;
            case "Villages":
              iconName = focused ? "location" : "location-outline";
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
        component={AdminDashboard}
        options={{ tabBarLabel: "Home" }}
      />
      <Tab.Screen 
        name="StationMasters" 
        component={ManageStationMasters}
        options={{ tabBarLabel: "SM" }}
      />
      <Tab.Screen 
        name="Talukas" 
        component={ManageTalukas}
      />
      <Tab.Screen 
        name="Villages" 
        component={ManageVillages}
      />
      <Tab.Screen name="Profile">
        {(props) => <ProfileScreen {...props} onLogout={onLogout} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}
