import SafeScreen from "@/components/SafeScreen";
import { API_BASE_URL, setApiBaseUrl } from "@/constants";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Slot } from "expo-router";
import { useEffect } from "react";
import "../global.css";

export default function RootLayout() {
  useEffect(() => {
    AsyncStorage.getItem("api_base_url").then((url) => {
      // Ignore stale local settings from a previous network.
      if (url?.trim() === API_BASE_URL) setApiBaseUrl(url);
    });
  }, []);

  return (
    <SafeScreen>
      <Slot />
    </SafeScreen>
  );
}
