import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import LoginScreen from "../screens/LoginScreen";
import VillagerDashboard from "../screens/VillagerDashboard";
import AdminDashboard from "../screens/AdminDashboard";
import StationMasterDashboard from "../screens/StationMasterDashboard";
import LinemanDashboard from "../screens/LinemanDashboard";
import VillagerTabs from "./VillagerTabs";

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Villager" component={VillagerTabs} />
        <Stack.Screen name="Admin" component={AdminDashboard} />
        <Stack.Screen name="StationMaster" component={StationMasterDashboard} />
        <Stack.Screen name="Lineman" component={LinemanDashboard} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
