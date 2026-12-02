import { COLORS } from "@/constants/colors";
import { Ionicons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";

type HistoryItemProps = {
  jenis_bbm: string;
  jumlah_liter: number;
  harga_total: number;
  tanggal_upload_struk: string;
  onPress?: () => void;
};

const HistoryItem = ({
  jenis_bbm,
  jumlah_liter,
  harga_total,
  tanggal_upload_struk,
  onPress,
}: HistoryItemProps) => {
  const fuelName = String(jenis_bbm ?? "-");
  const amount = parseAmount(harga_total);
  const date = tanggal_upload_struk ? new Date(tanggal_upload_struk) : null;
  return (
    <View
      style={{
        backgroundColor: COLORS.card,
        borderRadius: 12,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 2,
        elevation: 2,
        marginBottom: 8,
      }}
      className="flex-row items-center"
    >
      <TouchableOpacity onPress={onPress} className="flex-1 flex-row items-center p-4">
        <View className="w-10 h-10 rounded-full bg-neutral-100 justify-center items-center mr-3">
          <Ionicons name="car" size={20} color={COLORS.income} />
        </View>

        <View className="flex-1">
          <Text className="text-base font-medium text-text mb-1">
            {fuelName.toUpperCase()}
          </Text>
          <Text className="text-sm text-textLight">{jumlah_liter} Liter</Text>
        </View>

        <View className="items-end">
          <Text
            style={{ color: COLORS.income }}
            className="text-base font-semibold mb-1"
          >
            Rp {amount.toLocaleString("id-ID")}
          </Text>
          <Text className="text-xs text-textLight">
            {date && !Number.isNaN(date.getTime())
              ? date.toLocaleDateString("id-ID")
              : "-"}
          </Text>
        </View>
      </TouchableOpacity>

  
    </View>
  );
};

function parseAmount(value: unknown) {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;

  const text = String(value ?? "").trim().replace(/[^0-9.,-]/g, "");
  if (!text) return 0;

  // API decimal values such as "30000.00" must remain 30,000.
  const normalized = /^(-?\d+)\.\d{1,2}$/.test(text)
    ? text.replace(/^(-?\d+)\.\d{1,2}$/, "$1")
    : text.replace(/[.,]/g, "");
  return Number(normalized) || 0;
}

export default HistoryItem;
