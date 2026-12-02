import { COLORS } from "@/constants/colors";
import { Text, View } from "react-native";

// Menambahkan interface props agar data bisa dikirim dari Dashboard
interface TransactionCardProps {
  totalPengisian?: number;
  jenisBBMFavorit?: string;
}


const TransactionCard = ({ 
  totalPengisian = 0, 
  jenisBBMFavorit = "-" 
}: TransactionCardProps) => {
  return (
    <View
      style={{
        backgroundColor: COLORS.card,
        borderRadius: 16,
        padding: 20,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        marginBottom: 18,
      }}
    >
      <Text className="text-base text-textLight mb-1">Total Pengisian BBM</Text>
      {/* Menampilkan total harga dari tabel riwayat dengan format rupiah */}
      <Text className="text-3xl font-bold text-text mb-5">
        Rp {Number(totalPengisian || 0).toLocaleString("id-ID")}
      </Text>

      <View className="flex-row justify-center items-center border-t border-gray-100 pt-4">
        <View className="items-center">
          <Text className="text-sm text-textLight mb-1">
            Jenis BBM Terbanyak
          </Text>
          <Text
            style={{ color: COLORS.income }}
            className="text-lg font-semibold"
          >
            {/* Menampilkan Jenis BBM rata-rata milik user */}
            {jenisBBMFavorit}
          </Text>
        </View>

        {/* Bagian Jarak Tempuh dan Garis Pemisah telah dihapus sesuai instruksi */}
      </View>
    </View>
  );
};

export default TransactionCard;