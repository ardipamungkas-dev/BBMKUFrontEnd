import { API_BASE_URL } from "@/constants";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useRouter } from "expo-router";
import { Alert, TouchableOpacity } from "react-native";

const SignOutButton = () => {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        router.replace("/sign-in");
        return;
      }

      await axios.post(
        `${API_BASE_URL}/api/logout`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      await AsyncStorage.removeItem("token");
      router.replace("/sign-in");
    } catch (error) {
      console.log("Logout error:", error);
      Alert.alert("Error", "Gagal logout, coba lagi.");
    }
  };

  return (
    <TouchableOpacity
      onPress={handleLogout}
      activeOpacity={0.7}
      className="p-2.5 rounded-full bg-white shadow-sm shadow-gray-300 items-center justify-center"
    >
      <Ionicons name="log-out-outline" size={22} color="#374151" />
    </TouchableOpacity>
  );
};

export default SignOutButton;
