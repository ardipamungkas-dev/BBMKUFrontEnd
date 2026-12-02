import { API_BASE_URL } from "@/constants";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
    Image,
    Platform,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

const SignIn = () => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false); // 👁️ state baru

  async function handleLogin() {
    setErrors(null);
    setLoading(true);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/login`,
        {
          email,
          password,
          device_name: `${Platform.OS} ${Platform.Version}`,
        }
      );

      await AsyncStorage.setItem("token", response.data.token);
      router.replace("/(tabs)/home");
    } catch (error: any) {
      console.log("Error Response:", error.response);

      if (error.response?.status === 422) {
        const validationErrors = error.response?.data?.errors;

        if (validationErrors) {
          const messages = Object.values(validationErrors).flat();
          setErrors(messages.join("\n"));
        } else {
          setErrors("Data yang Anda masukkan tidak valid.");
        }
      } else if (error.response?.data?.message) {
        setErrors(error.response.data.message);
      } else if (error.request) {
        setErrors(
          `Server tidak bisa dijangkau di ${API_BASE_URL}. Pastikan HP dan komputer berada di Wi-Fi yang sama.`
        );
      } else {
        setErrors("Permintaan login gagal. Silakan coba lagi.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAwareScrollView
      className="flex-1 bg-white"
      contentContainerStyle={{ flexGrow: 1 }}
      enableOnAndroid
    >
      <View className="flex-1 justify-center items-center px-6 py-10">
        {/* Logo */}
        <Image
          source={require("@/assets/images/logo.png")}
          className="h-40 w-40 mb-4"
          resizeMode="contain"
        />

        {/* Judul */}
        <Text className="text-3xl font-bold text-gray-800 mb-2">
          Selamat Datang 👋
        </Text>
        <Text className="text-gray-500 mb-8 text-center">
          Masuk untuk melanjutkan ke akun Anda
        </Text>

        {/* Card Login */}
        <View className="w-full bg-white rounded-3xl shadow-md p-6">
          {/* Email */}
          <Text className="text-gray-700 font-semibold mb-2">Email</Text>
          <TextInput
            className="bg-gray-50 rounded-xl border border-gray-300 p-4 text-base mb-4 focus:border-primary"
            placeholder="Masukkan email"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />

          {/* Password dengan ikon toggle */}
          <Text className="text-gray-700 font-semibold mb-2">Kata Sandi</Text>
          <View className="flex-row items-center bg-gray-50 rounded-xl border border-gray-300 mb-4">
            <TextInput
              className="flex-1 p-4 text-base"
              placeholder="Masukkan kata sandi"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              value={password}
              onChangeText={setPassword}
            />
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              className="pr-4"
            >
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={22}
                color="#888"
              />
            </TouchableOpacity>
          </View>

          {/* Error Message */}
          {errors && (
            <View className="bg-red-50 border border-red-300 rounded-xl p-3 mb-4">
              <Text className="text-red-500 text-sm text-center">{errors}</Text>
            </View>
          )}

          {/* Tombol Login */}
          <TouchableOpacity
            className={`rounded-xl p-4 ${
              loading ? "bg-primary/70" : "bg-primary"
            } items-center`}
            onPress={handleLogin}
            disabled={loading}
          >
            <Text className="text-white font-semibold text-lg">
              {loading ? "Memproses..." : "Masuk"}
            </Text>
          </TouchableOpacity>
        </View>

        
      </View>
    </KeyboardAwareScrollView>
  );
};

export default SignIn;
