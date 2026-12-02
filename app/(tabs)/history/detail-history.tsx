import { API_BASE_URL } from "@/constants";
import { COLORS } from "@/constants/colors";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const DetailHistory = () => {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [item, setItem] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const token = await AsyncStorage.getItem("token");
        const response = await axios.get(`${API_BASE_URL}/api/riwayats/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 15000,
        });
        setItem(response.data?.data || response.data);
      } catch (error: any) {
        console.log("Gagal mengambil detail riwayat:", error.response?.data || error.message);
        Alert.alert("Error", "Detail riwayat tidak dapat dimuat.", [
          { text: "Kembali", onPress: () => router.back() },
        ]);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchDetail();
  }, [id]);

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!item) return null;

  const filePath = item.file_url || item.file_struk || item.foto_struk || item.struk;
  const imageUri = filePath ? buildImageUri(String(filePath)) : null;

  return (
    <ScrollView className="flex-1 bg-gray-50" contentContainerStyle={{ padding: 20, paddingBottom: 120 }}>
      <TouchableOpacity onPress={() => router.back()} className="mb-5">
        <Text className="text-primary font-semibold">‹ Kembali</Text>
      </TouchableOpacity>

      <Text className="text-2xl font-bold text-gray-800 mb-5">Detail Riwayat BBM</Text>

      {imageUri ? (
        <View className="bg-white rounded-2xl p-3 mb-5">
          <Image source={{ uri: imageUri }} style={{ width: "100%", height: 320 }} resizeMode="contain" />
          <Text className="text-center text-xs text-gray-500 mt-2">Foto struk</Text>
        </View>
      ) : (
        <View className="bg-gray-100 rounded-2xl p-6 mb-5">
          <Text className="text-center text-gray-500">Foto struk tidak tersedia</Text>
        </View>
      )}

      <View className="bg-white rounded-2xl p-5">
        <Text className="text-gray-500 text-sm">Jenis BBM</Text>
        <Text className="text-lg font-semibold mb-4">{item.jenis_bbm || "-"}</Text>
        <Text className="text-gray-500 text-sm">Jumlah Liter</Text>
        <Text className="text-lg font-semibold mb-4">{item.jumlah_liter || 0} Liter</Text>
        <Text className="text-gray-500 text-sm">Harga Total</Text>
        <Text className="text-lg font-semibold text-green-700 mb-4">
          Rp {parseAmount(item.harga_total).toLocaleString("id-ID")}
        </Text>
        <Text className="text-gray-500 text-sm">Tanggal Upload</Text>
        <Text className="text-base mb-4">
          {item.tanggal_upload_struk ? new Date(item.tanggal_upload_struk).toLocaleDateString("id-ID") : "-"}
        </Text>
        <Text className="text-gray-500 text-sm">Operasional</Text>
        <Text className="text-base">{item.operasional?.tujuan || "-"}</Text>
      </View>
    </ScrollView>
  );
};

function buildImageUri(filePath: string) {
  // Laravel may return APP_URL as localhost, which is unreachable from a phone.
  const normalizedPath = filePath.replace(/^storage\//, "");
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(filePath)) {
    return filePath.replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i, API_BASE_URL);
  }
  if (/^https?:\/\//i.test(filePath)) return filePath;
  return `${API_BASE_URL}/storage/${normalizedPath.replace(/^\//, "")}`;
}

function parseAmount(value: unknown) {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;

  const text = String(value ?? "").trim().replace(/[^0-9.,-]/g, "");
  if (!text) return 0;
  const normalized = /^(-?\d+)\.\d{1,2}$/.test(text)
    ? text.replace(/^(-?\d+)\.\d{1,2}$/, "$1")
    : text.replace(/[.,]/g, "");
  return Number(normalized) || 0;
}

export default DetailHistory;
