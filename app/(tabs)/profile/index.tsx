import { API_BASE_URL, setApiBaseUrl } from "@/constants";
import { COLORS } from "@/constants/colors";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Image,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View
} from "react-native";

const Profile = () => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  const [apiUrl, setApiUrl] = useState(API_BASE_URL);
  const [savedMessage, setSavedMessage] = useState("");
  const router = useRouter();

  useEffect(() => {
    AsyncStorage.getItem("api_base_url").then((url) => {
      if (url) setApiUrl(url);
    });
  }, []);

  const saveApiUrl = async () => {
    const normalizedUrl = apiUrl.trim().replace(/\/$/, "");
    if (!/^https?:\/\/[^\s]+$/.test(normalizedUrl)) {
      setSavedMessage("Masukkan URL valid, contoh: http://192.168.100.192:8000");
      return;
    }
    setApiUrl(normalizedUrl);
    setApiBaseUrl(normalizedUrl);
    await AsyncStorage.setItem("api_base_url", normalizedUrl);
    setSavedMessage("Alamat server berhasil disimpan");
  };

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = await AsyncStorage.getItem("token");
        if (!token) return;

        const res = await axios.get(`${API_BASE_URL}/api/user`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setUser(res.data);
      } catch (err) {
        console.log("Gagal mengambil data user:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text className="text-primary mt-2">Memuat profil...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <Text className="text-red-600 font-semibold">
          Gagal memuat data pengguna
        </Text>
      </View>
    );
  }

  // Gambar profil: jika tidak ada atau gagal load, tampilkan default yang valid
  const defaultProfileImage = require("@/assets/images/logo.png");

  const profileImage = user?.foto && !imageError
    ? { uri: `${API_BASE_URL}/public/storage/${user.foto}` }
    : defaultProfileImage;

  return (
    <ScrollView
      className="flex-1 bg-gray-50"
      contentContainerStyle={{ paddingBottom: 110 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header Profile */}
      <View
        className="items-center p-8 bg-white rounded-b-3xl shadow-md"
        style={{
          shadowColor: "#000",
          shadowOpacity: 0.1,
          shadowRadius: 6,
          elevation: 4,
        }}
      >
        <Image
          source={profileImage}
          style={{
            width: 112,
            height: 112,
            borderRadius: 56,
            marginBottom: 16,
            borderWidth: 4,
            borderColor: "rgba(139, 89, 62, 0.15)",
            backgroundColor: "#f3f4f6",
          }}
          resizeMode="cover"
          onError={() => setImageError(true)}
        />
        <Text className="text-xl font-bold text-gray-600">{user.name}</Text>
        <Text className="text-sm text-primary mt-1">{user.email}</Text>
      </View>

      {/* Detail Info */}
      <View className="p-6">
        <Text className="text-lg font-semibold mb-4 text-gray-800">
          Informasi Akun
        </Text>

        {[
          { label: "Nama Lengkap", value: user.name },
          { label: "Email", value: user.email },
          { label: "No. Telepon", value: user.nomor_hp },
          { label: "Alamat", value: user.alamat },
          { label: "Jenis Kelamin", value: user.jenis_kelamin },
        ].map((item, index) => (
          <View
            key={index}
            className="bg-white rounded-2xl p-4 mb-3 shadow-sm"
            style={{
              shadowColor: "#000",
              shadowOpacity: 0.05,
              shadowRadius: 2,
              elevation: 2,
            }}
          >
            <Text className="text-gray-600 text-sm">{item.label}</Text>
            <Text className="text-base font-medium text-gray-800">
              {item.value || "Belum diisi"}
            </Text>
          </View>
        ))}

        <Text className="text-lg font-semibold mb-4 mt-3 text-gray-800">
          Pengaturan Server
        </Text>
        <View className="bg-white rounded-2xl p-4 shadow-sm">
          <Text className="text-gray-600 text-sm mb-2">IP/API backend</Text>
          <TextInput
            value={apiUrl}
            onChangeText={setApiUrl}
            autoCapitalize="none"
            keyboardType="url"
            placeholder="http://192.168.100.192:8000"
            className="border border-gray-200 rounded-xl px-3 py-3 text-gray-800"
          />
          <Pressable
            onPress={saveApiUrl}
            className="bg-primary rounded-xl py-3 mt-3 items-center"
          >
            <Text className="text-white font-semibold">Simpan Alamat Server</Text>
          </Pressable>
          {!!savedMessage && (
            <Text className="text-sm text-gray-600 mt-2">{savedMessage}</Text>
          )}
        </View>

        {/* Tombol Edit Profil */}
       
      </View>
    </ScrollView>
  );
};

export default Profile;
