/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
import Header from "@/components/Header";
import HistoryItem from "@/components/HistoryItem";
import { API_BASE_URL } from "@/constants";
import { COLORS } from "@/constants/colors";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

const History = () => {
  const router = useRouter();
  const [riwayats, setRiwayats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userName, setUserName] = useState<string>("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchRiwayats = async (reset = false) => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) return;

      const response = await axios.get(
        `${API_BASE_URL}/api/riwayats?page=${page}&search=${search}&sort=${sort}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Laravel pagination uses data, while a plain array response does not.
      const newData = Array.isArray(response.data)
        ? response.data
        : Array.isArray(response.data.data)
          ? response.data.data
          : [];
      console.log("Riwayat diterima:", newData.length, response.data);
      setRiwayats((prev) => (reset ? newData : [...prev, ...newData]));
      setHasMore(Boolean(response.data?.next_page_url));
    } catch (error) {
      console.log("Gagal ambil data riwayat:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchUser = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) return;

      const userRes = await axios.get(`${API_BASE_URL}/api/user`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUserName(userRes.data.name);
    } catch (error) {
      console.log("Gagal ambil data user:", error);
    }
  };

  useEffect(() => {
    fetchUser();
    fetchRiwayats(true);
  }, [sort]);

  const onRefresh = () => {
    setRefreshing(true);
    setPage(1);
    fetchRiwayats(true);
  };

  const handleSearch = () => {
    setPage(1);
    setLoading(true);
    fetchRiwayats(true);
  };

  const loadMore = () => {
    if (hasMore && !loading) {
      setPage((prev) => prev + 1);
      fetchRiwayats();
    }
  };

  return (
    <View className="flex-1 bg-white">
      {/* Header */}
      <View className="px-5 pb-0">
        <Header userName={userName} />

        {/* Judul + Sort */}
        <View className="flex-row justify-between items-center mb-3 mt-1">
          <Text
            className="text-lg font-semibold"
            style={{ color: COLORS.text }}
          >
            Riwayat Pengisian BBM
          </Text>
          <TouchableOpacity
            onPress={() => setSort(sort === "asc" ? "desc" : "asc")}
            className="flex-row items-center"
          >
            <Ionicons
              name={sort === "asc" ? "arrow-up" : "arrow-down"}
              size={16}
              color={COLORS.primary}
            />
            <Text className="text-sm ml-1 text-primary font-medium">
              {sort === "asc" ? "Terbaru" : "Terlama"}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={() => router.push("/(tabs)/history/add-history")}
          className="flex-row items-center justify-center rounded-2xl bg-[#8B593E] py-3 mb-4"
        >
          <Ionicons name="add-circle-outline" size={20} color="white" />
          <Text className="text-white font-semibold ml-2">Tambah Data BBM</Text>
        </TouchableOpacity>

        {/* Search Bar */}
        <View
          className="flex-row items-center mb-3 bg-neutral-100 rounded-full px-4 py-2"
          style={{
            shadowColor: COLORS.shadow,
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.08,
            shadowRadius: 2,
          }}
        >
          <Ionicons name="search" size={18} color={COLORS.textLight} />
          <TextInput
            placeholder="Cari jenis BBM..."
            placeholderTextColor={COLORS.textLight}
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={handleSearch}
            className="flex-1 ml-2 text-base text-text"
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Ionicons
                name="close-circle"
                size={18}
                color={COLORS.textLight}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* List Data */}
      {loading && page === 1 ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text className="mt-3 text-base text-textLight">
            Memuat riwayat pengisian BBM...
          </Text>
        </View>
      ) : (
        <FlatList
          className="flex-1 mx-5"
          contentContainerStyle={{ paddingBottom: 25 }}
          data={riwayats}
          keyExtractor={(item, index) =>
            item?.id ? `riwayat-${item.id}` : `index-${index}`
          }
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          onEndReached={loadMore}
          onEndReachedThreshold={0.3}
          renderItem={({ item }) => (
            <HistoryItem
              jenis_bbm={item.jenis_bbm}
              jumlah_liter={item.jumlah_liter}
              harga_total={item.harga_total}
              tanggal_upload_struk={item.tanggal_upload_struk}
              onPress={() => router.push({
                pathname: "/(tabs)/history/detail-history",
                params: { id: String(item.id) },
              })}
            />
          )}
          ListEmptyComponent={
            <View className="py-20 items-center">
              <Ionicons
                name="document-outline"
                size={40}
                color={COLORS.textLight}
              />
              <Text className="mt-3 text-textLight text-base">
                Belum ada data riwayat BBM
              </Text>
            </View>
          }
          ListFooterComponent={
            hasMore ? (
              <ActivityIndicator
                size="small"
                color={COLORS.primary}
                className="mt-2"
              />
            ) : (
              <Text className="text-center text-textLight mt-3">
                Semua data telah dimuat
              </Text>
            )
          }
        />
      )}
    </View>
  );
};

export default History;
