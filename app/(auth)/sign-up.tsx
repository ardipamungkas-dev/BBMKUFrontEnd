import { API_BASE_URL } from "@/constants";
import { Ionicons } from "@expo/vector-icons"; // 👁️ ikon
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  Image,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

// ✅ Tambahkan type untuk password strength
type StrengthLevel = "Lemah" | "Sedang" | "Kuat" | "";

const SignUp = () => {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // ✅ Hitung kekuatan password
  const passwordStrength: StrengthLevel = useMemo(() => {
    if (password.length === 0) return "";
    if (password.length < 6) return "Lemah";
    if (!/[A-Z]/.test(password) || !/[0-9]/.test(password)) return "Sedang";
    return "Kuat";
  }, [password]);

  // ✅ Warna indikator berdasarkan kekuatan password
  const strengthColors: Record<Exclude<StrengthLevel, "">, string> = {
    Lemah: "#ef4444", // merah
    Sedang: "#f59e0b", // kuning
    Kuat: "#10b981", // hijau
  };

  const passwordStrengthColor =
    passwordStrength && strengthColors[passwordStrength]
      ? strengthColors[passwordStrength]
      : "#9ca3af";

  // ✅ Validasi sebelum submit
  const isFormValid =
    name.trim().length > 0 &&
    email.trim().length > 0 &&
    password.length >= 6 &&
    password === confirmPassword;

  const handleRegister = async () => {
    if (!isFormValid) {
      setErrors("Pastikan semua kolom terisi dengan benar.");
      return;
    }

    setErrors(null);
    setLoading(true);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/register`,
        {
          name,
          email,
          password,
          device_name: `${Platform.OS} ${Platform.Version}`,
        }
      );

      await AsyncStorage.setItem("token", response.data.token);
      router.replace("/(tabs)/home");
    } catch (error: any) {
      if (error.response?.status === 422) {
        setErrors("Email sudah digunakan atau data tidak valid.");
      } else {
        setErrors("Terjadi kesalahan saat mendaftar. Coba lagi.");
      }
    } finally {
      setLoading(false);
    }
  };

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
          className="h-36 w-36 mb-4"
          resizeMode="contain"
        />

        {/* Judul */}
        <Text className="text-3xl font-bold text-gray-800 mb-2">Buat Akun</Text>
        <Text className="text-gray-500 mb-8 text-center">
          Daftar untuk mulai menggunakan aplikasi
        </Text>

        {/* Card Daftar */}
        <View className="w-full bg-white rounded-3xl shadow-md p-6">
          {/* Nama */}
          <Text className="text-gray-700 font-semibold mb-2">Nama Lengkap</Text>
          <TextInput
            className="bg-gray-50 rounded-xl border border-gray-300 p-4 text-base mb-4 focus:border-primary"
            placeholder="Masukkan nama lengkap"
            autoCapitalize="words"
            value={name}
            onChangeText={setName}
          />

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

          {/* Password */}
          <Text className="text-gray-700 font-semibold mb-2">Kata Sandi</Text>
          <View className="flex-row items-center bg-gray-50 rounded-xl border border-gray-300 mb-2">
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

          {/* Indikator Kekuatan Password */}
          {password.length > 0 && (
            <Text
              className="text-sm font-medium mb-3"
              style={{ color: passwordStrengthColor }}
            >
              Kekuatan kata sandi: {passwordStrength}
            </Text>
          )}

          {/* Konfirmasi Password */}
          <Text className="text-gray-700 font-semibold mb-2">
            Konfirmasi Kata Sandi
          </Text>
          <View className="flex-row items-center bg-gray-50 rounded-xl border border-gray-300 mb-4">
            <TextInput
              className="flex-1 p-4 text-base"
              placeholder="Ulangi kata sandi"
              secureTextEntry={!showConfirmPassword}
              autoCapitalize="none"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
            <TouchableOpacity
              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              className="pr-4"
            >
              <Ionicons
                name={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
                size={22}
                color="#888"
              />
            </TouchableOpacity>
          </View>

          {/* Error Jika Password Tidak Cocok */}
          {confirmPassword.length > 0 && password !== confirmPassword && (
            <Text className="text-red-500 text-sm mb-3">
              Kata sandi dan konfirmasi tidak cocok.
            </Text>
          )}

          {/* Error Message Global */}
          {errors && (
            <View className="bg-red-50 border border-red-300 rounded-xl p-3 mb-4">
              <Text className="text-red-500 text-sm text-center">{errors}</Text>
            </View>
          )}

          {/* Tombol Daftar */}
          <TouchableOpacity
            className={`rounded-xl p-4 ${
              isFormValid ? "bg-primary" : "bg-gray-400"
            } items-center`}
            onPress={handleRegister}
            disabled={!isFormValid || loading}
          >
            <Text className="text-white font-semibold text-lg">
              {loading ? "Mendaftar..." : "Daftar"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Link Login */}
        <View className="flex-row justify-center items-center mt-6">
          <Text className="text-gray-600">Sudah punya akun?</Text>
          <TouchableOpacity onPress={() => router.replace("/sign-in")}>
            <Text className="text-primary font-semibold ml-1">Masuk</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAwareScrollView>
  );
};

export default SignUp;
