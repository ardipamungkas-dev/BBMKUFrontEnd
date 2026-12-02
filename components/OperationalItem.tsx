import { COLORS } from "@/constants/colors";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Linking, Alert, Text, TouchableOpacity, View } from "react-native";

type OperationalItemProps = {
  nama_kendaraan: string;
  tanggal_operasional: string;
  tujuan: string;
  foto_kendaraan: string;
  lokasi?: string; // Tambahkan prop lokasi
};

const OperationalItem = ({
  nama_kendaraan,
  tanggal_operasional,
  tujuan,
  lokasi,
}: OperationalItemProps) => {

  // Fungsi untuk membuka Google Maps
  const handleOpenMap = async () => {
    if (!lokasi) {
      Alert.alert("Info", "Link lokasi tidak tersedia untuk data ini.");
      return;
    }

    try {
      const supported = await Linking.canOpenURL(lokasi);
      if (supported) {
        await Linking.openURL(lokasi);
      } else {
        Alert.alert("Error", "Format link tidak didukung atau browser tidak ditemukan.");
      }
    } catch (error) {
      Alert.alert("Error", "Gagal membuka peta.");
    }
  };

  return (
    <View
      style={{
        backgroundColor: COLORS.card,
        borderRadius: 14,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 3,
        elevation: 2,
        marginBottom: 10,
      }}
    >
      <View className="flex-row items-center p-4">
        <View className="flex-1">
          <Text className="text-base font-semibold text-text mb-1">
            {nama_kendaraan}
          </Text>
          <Text className="text-sm text-textLight mb-2">{tujuan}</Text>
          
          {/* Tombol Navigasi ke Maps */}
          {lokasi && (
            <TouchableOpacity 
              onPress={handleOpenMap}
              className="flex-row items-center bg-blue-50 self-start px-3 py-1.5 rounded-full"
            >
              <Ionicons name="location" size={14} color="#2563eb" />
              <Text className="text-blue-600 text-xs font-bold ml-1">
                Lihat Lokasi
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <View className="items-end">
          <Text className="text-xs text-textLight mb-1">
            {new Date(tanggal_operasional).toLocaleDateString("id-ID")}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default OperationalItem;