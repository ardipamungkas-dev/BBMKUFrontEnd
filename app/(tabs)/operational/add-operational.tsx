// app/(tabs)/add-operasional.tsx
import { API_BASE_URL } from "@/constants";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from "@react-native-picker/picker";
import axios from "axios";
import * as DocumentPicker from "expo-document-picker";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";

const AddOperasional = () => {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [fotoKendaraan, setFotoKendaraan] = useState<any>(null);
  const [fotoStnk, setFotoStnk] = useState<any>(null);
  const [kendaraans, setKendaraans] = useState<any[]>([]);
  const [loadingKendaraan, setLoadingKendaraan] = useState(true);

  const [form, setForm] = useState({
    kendaraan_id: "",
    tanggal_operasional: "",
    tujuan: "",
    jarak_tempuh: "",
  });

  // 🔹 Ambil daftar kendaraan user
  useEffect(() => {
    const fetchKendaraan = async () => {
      try {
        const token = await AsyncStorage.getItem("token");
        const res = await axios.get(`${API_BASE_URL}/api/kendaraans`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setKendaraans(res.data || []);
      } catch (err) {
        console.log("Gagal ambil kendaraan:", err);
        Alert.alert("Error", "Gagal ambil daftar kendaraan");
      } finally {
        setLoadingKendaraan(false);
      }
    };
    fetchKendaraan();
  }, []);

  // 🔹 Fungsi untuk memilih file foto
  const pickFile = async (setter: any) => {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: ["image/*"],
      copyToCacheDirectory: true,
      multiple: false,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const file = result.assets[0];
      setter(file);
    } else {
      setter(null);
    }
  } catch (e) {
    console.log("pickFile error:", e);
    Alert.alert("Error", "Gagal memilih file");
  }
  };

  // 🔹 Simpan data operasional
  const handleSave = async () => {
    if (
      !form.kendaraan_id ||
      !form.tanggal_operasional ||
      !fotoKendaraan ||
      !fotoStnk ||
      !form.jarak_tempuh
    ) {
      Alert.alert("Error", "Lengkapi semua field wajib diisi");
      return;
    }

    try {
      setSaving(true);
      const token = await AsyncStorage.getItem("token");
      const formData = new FormData();

      // 🔸 Foto kendaraan
      const uriKendaraan: string = fotoKendaraan.uri;
      const nameKendaraan =
        fotoKendaraan.name || uriKendaraan.split("/").pop() || "kendaraan.jpg";
      const mimeKendaraan =
        (fotoKendaraan as any).mimeType || "image/jpeg";
      formData.append("foto_kendaraan", {
        uri: uriKendaraan,
        name: nameKendaraan,
        type: mimeKendaraan,
      } as any);

      // 🔸 Foto STNK
      const uriStnk: string = fotoStnk.uri;
      const nameStnk = fotoStnk.name || uriStnk.split("/").pop() || "stnk.jpg";
      const mimeStnk = (fotoStnk as any).mimeType || "image/jpeg";
      formData.append("foto_stnk", {
        uri: uriStnk,
        name: nameStnk,
        type: mimeStnk,
      } as any);

      // 🔸 Field lainnya
      formData.append("kendaraan_id", form.kendaraan_id.toString());
      formData.append("tanggal_operasional", form.tanggal_operasional);
      formData.append("tujuan", form.tujuan);
      formData.append("jarak_tempuh", form.jarak_tempuh.toString());

      const res = await axios.post(
        `${API_BASE_URL}/api/operasionals`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      console.log("Tambah operasional:", res.data);
      Alert.alert("Berhasil", "Data operasional berhasil ditambahkan", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (err: any) {
      console.log("Error tambah operasional:", err.response?.data || err.message);
      const serverMsg =
        err.response?.data?.message ||
        (err.response?.data?.errors &&
          JSON.stringify(err.response.data.errors));
      Alert.alert("Error", serverMsg || "Gagal menambahkan data operasional");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-white p-6"
      contentContainerStyle={{ paddingBottom: 120 }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <Text className="text-lg font-semibold text-primary mb-4">
        Tambah Data Operasional
      </Text>

      {/* Pilih Kendaraan */}
      <Text className="text-text text-base font-semibold mb-1">Kendaraan</Text>
      <View className="bg-white rounded-xl mb-3 border border-primary/50">
        {loadingKendaraan ? (
          <ActivityIndicator size="small" color="#8B593E" />
        ) : (
          <Picker
            selectedValue={form.kendaraan_id}
            onValueChange={(val) =>
              setForm({ ...form, kendaraan_id: String(val) })
            }
          >
            <Picker.Item label="Pilih Kendaraan" value="" />
            {kendaraans.map((k) => (
              <Picker.Item
                key={k.id}
                label={k.kode_kendaraan || k.kode || `Kendaraan ${k.id}`}
                value={k.id}
              />
            ))}
          </Picker>
        )}
      </View>

      {/* Tanggal Operasional */}
      <Text className="text-text text-base font-semibold mb-1">
        Tanggal Operasional
      </Text>
      <TextInput
        className="bg-white rounded-xl p-4 mb-4 border border-primary/50 focus:border-primary"
        placeholder="YYYY-MM-DD"
        value={form.tanggal_operasional}
        onChangeText={(val) => setForm({ ...form, tanggal_operasional: val })}
      />

      {/* Tujuan */}
      <Text className="text-text text-base font-semibold mb-1">Tujuan</Text>
      <TextInput
        className="bg-white rounded-xl p-4 mb-4 border border-primary/50 focus:border-primary"
        placeholder="Masukkan tujuan (opsional)"
        value={form.tujuan}
        onChangeText={(val) => setForm({ ...form, tujuan: val })}
      />

      {/* Jarak Tempuh */}
      <Text className="text-text text-base font-semibold mb-1">
        Jarak Tempuh (KM)
      </Text>
      <TextInput
        className="bg-white rounded-xl p-4 mb-4 border border-primary/50 focus:border-primary"
        placeholder="Contoh: 120"
        keyboardType="numeric"
        value={form.jarak_tempuh}
        onChangeText={(val) => setForm({ ...form, jarak_tempuh: val })}
      />

      {/* Upload Foto Kendaraan */}
      <Text className="text-text text-base font-semibold mb-1">
        Foto Kendaraan
      </Text>
      <TouchableOpacity
        onPress={() => pickFile(setFotoKendaraan)}
        className="bg-white rounded-xl p-4 mb-3 border border-[#8B593E]"
      >
        <Text className="text-primary">
          {fotoKendaraan
            ? fotoKendaraan.name || fotoKendaraan.uri.split("/").pop()
            : "Upload Foto Kendaraan"}
        </Text>
      </TouchableOpacity>

      {/* Upload Foto STNK */}
      <Text className="text-text text-base font-semibold mb-1">Foto STNK</Text>
      <TouchableOpacity
        onPress={() => pickFile(setFotoStnk)}
        className="bg-white rounded-xl p-4 mb-3 border border-[#8B593E]"
      >
        <Text className="text-primary">
          {fotoStnk
            ? fotoStnk.name || fotoStnk.uri.split("/").pop()
            : "Upload Foto STNK"}
        </Text>
      </TouchableOpacity>

      {/* Tombol Simpan */}
      <TouchableOpacity
        disabled={saving}
        onPress={handleSave}
        className="bg-[#8B593E] rounded-2xl py-4 items-center shadow-md"
      >
        <Text className="text-white font-semibold text-base">
          {saving ? "Menyimpan..." : "Simpan Operasional"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default AddOperasional;
