import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import VillagerTabs from "./VillagerTabs";
import SuperAdminTabs from "./SuperAdminTabs";

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  const [isAuth, setIsAuth] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const checkAuth = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      const userData = await AsyncStorage.getItem("user");
      
      if (token && userData) {
        const user = JSON.parse(userData);
        setUserRole(user.role);
        setIsAuth(true);
      } else {
        setIsAuth(false);
      }
    } catch (error) {
      console.error("Auth check error:", error);
      setIsAuth(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem("token");
      await AsyncStorage.removeItem("user");
      setIsAuth(false);
      setUserRole(null);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  if (isLoading) {
    return null;
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!isAuth ? (
        <>
          <Stack.Screen name="Login">
            {(props) => <LoginScreen {...props} onLogin={checkAuth} />}
          </Stack.Screen>
          <Stack.Screen name="Register" component={RegisterScreen} />
        </>
      ) : (
        <Stack.Screen name="App">
          {(props) =>
            userRole === "SUPERADMIN" ? (
              <SuperAdminTabs {...props} onLogout={handleLogout} />
            ) : (
              <VillagerTabs {...props} onLogout={handleLogout} />
            )
          }
        </Stack.Screen>
      )}
    </Stack.Navigator>
  );
}
