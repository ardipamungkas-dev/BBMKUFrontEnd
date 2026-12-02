/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
import Header from "@/components/Header";
import TransactionCard from "@/components/TransactionCard";
import { API_BASE_URL } from "@/constants";
import { COLORS } from "@/constants/colors";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Text,
    View,
} from "react-native";

const Home = () => {
  const [riwayats, setRiwayats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userName, setUserName] = useState<string>("");

  const [stats, setStats] = useState({
    total_pengisian: 0,
    bbm_favorit: "-",
  });
  const [monthlyTotals, setMonthlyTotals] = useState<{ label: string; total: number }[]>([]);

  const getRiwayatItems = (responseData: any) => {
    if (Array.isArray(responseData)) return responseData;
    if (Array.isArray(responseData?.data)) return responseData.data;
    return [];
  };

  const calculateStats = (items: any[]) => {
    const parseAmount = (value: unknown) => {
      const text = String(value ?? "").trim().replace(/[^0-9.,-]/g, "");
      const normalized = /^(-?\d+)\.\d{1,2}$/.test(text)
        ? text.replace(/^(-?\d+)\.\d{1,2}$/, "$1")
        : text.replace(/[.,]/g, "");
      return Number(normalized || 0);
    };

    const total = items.reduce((sum, item) => {
      const value = parseAmount(item?.harga_total);
      return sum + (Number.isFinite(value) ? value : 0);
    }, 0);

    const counts = items.reduce<Record<string, number>>((result, item) => {
      const type = String(item?.jenis_bbm || "").trim().toLowerCase();
      if (type) result[type] = (result[type] || 0) + 1;
      return result;
    }, {});
    const favorite = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || "-";

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date();
      date.setMonth(date.getMonth() - (5 - index), 1);
      return { year: date.getFullYear(), month: date.getMonth(), label: monthNames[date.getMonth()], total: 0 };
    });
    items.forEach((item) => {
      const dateValue = item?.tanggal_upload_struk || item?.created_at;
      const date = dateValue ? new Date(dateValue) : null;
      if (!date || Number.isNaN(date.getTime())) return;
      const month = months.find((entry) => entry.year === date.getFullYear() && entry.month === date.getMonth());
      if (month) {
        const value = parseAmount(item?.harga_total);
        month.total += Number.isFinite(value) ? value : 0;
      }
    });
    setMonthlyTotals(months.map(({ label, total }) => ({ label, total })));

    return { total_pengisian: total, bbm_favorit: favorite };
  };

  const fetchData = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) return;

      // Use the same riwayat response as the history screen so the dashboard
      // total always matches the records the user can actually see.
      const [userRes, riwayatRes] = await Promise.allSettled([
        axios.get(`${API_BASE_URL}/api/user`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get(`${API_BASE_URL}/api/riwayats?per_page=1000`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (userRes.status === "fulfilled") {
        setUserName(userRes.value.data.name);
      }
      if (riwayatRes.status === "fulfilled") {
        const items = getRiwayatItems(riwayatRes.value.data);
        setRiwayats(items);
        // Calculate from the authenticated user's receipt history response.
        setStats(calculateStats(items));
      }
    } catch (error) {
      console.log("Gagal memuat data utama:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  return (
    <View className="flex-1 bg-white">
      <View className="px-5 pb-0">
        <Header  userName={userName} />
       <TransactionCard 
          totalPengisian={stats.total_pengisian} 
          jenisBBMFavorit={stats.bbm_favorit} 
        />
       
      </View>

      {loading ? (
        <View className="flex-1 justify-center items-center bg-white">
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text className="mt-3 text-base text-textLight">
          </Text>
        </View>
      ) : (
        <View className="flex-1 px-5">
          <View className="rounded-2xl bg-white border border-gray-100 p-4">
            <Text className="text-base font-semibold text-text mb-1">Pengisian BBM per Bulan</Text>
            <Text className="text-xs text-textLight mb-4">Total harga dalam 6 bulan terakhir</Text>
            <View className="flex-row items-end justify-between h-44">
              {monthlyTotals.map((item) => {
                const max = Math.max(...monthlyTotals.map((entry) => entry.total), 1);
                const height = item.total > 0 ? Math.max((item.total / max) * 125, 8) : 4;
                return (
                  <View key={item.label} className="items-center flex-1">
                    <Text className="text-[9px] text-textLight mb-1">
                      {item.total > 0 ? `Rp ${(item.total / 1000).toFixed(0)}K` : "-"}
                    </Text>
                    <View style={{ height, backgroundColor: "#8B593E", width: 24, borderRadius: 6 }} />
                    <Text className="text-[10px] text-textLight mt-2">{item.label}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default Home;
