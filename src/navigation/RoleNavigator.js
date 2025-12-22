import AsyncStorage from "@react-native-async-storage/async-storage";
import VillagerDashboard from "../screens/VillagerDashboard";
import AdminDashboard from "../screens/AdminDashboard";
import StationMasterDashboard from "../screens/StationMasterDashboard";
import LinemanDashboard from "../screens/LinemanDashboard";
import VillagerTabs from "./VillagerTabs";

export default function RoleNavigator() {
  const role = AsyncStorage.getItem("role");

  if (role === "ADMIN") return <AdminDashboard />;
  if (role === "STATION_MASTER") return <StationMasterDashboard />;
  if (role === "LINEMAN") return <LinemanDashboard />;

  return <VillagerTabs />;
}
