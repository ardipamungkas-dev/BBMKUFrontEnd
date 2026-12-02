/* eslint-disable react-hooks/immutability, react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
import { API_BASE_URL } from "@/constants";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from "@react-native-picker/picker";
import axios from "axios";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    Alert,
    Image,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import LoadingOverlay from './LoadingOverlay';

const AddRiwayat = () => {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [fileStruk, setFileStruk] = useState<any>(null);
  const [ocrResult, setOcrResult] = useState<string>("");
  const [retryCamera, setRetryCamera] = useState(false);

  const [metrics, setMetrics] = useState<any>(null);
  const [debugImages, setDebugImages] = useState<any>(null);
  const [rawText, setRawText] = useState<string>(""); 
  const [kendaraans, setKendaraans] = useState<any[]>([]);
  const [ocrLocked, setOcrLocked] = useState({
    jenis_bbm: false,
    jumlah_liter: false,
    harga_total: false,
    harga_perliter: false,
  });
  const [ocrConfirmed, setOcrConfirmed] = useState(false);

  const formatPrice = (value: string | number) => {
    const numericValue = Number(String(value ?? "").replace(/\./g, "").replace(/[^0-9.-]/g, ""));
    return Number.isFinite(numericValue) && numericValue >= 0
      ? Math.round(numericValue).toLocaleString("id-ID")
      : "";
  };

  const unformatPrice = (value: string) => value.replace(/\./g, "").replace(/[^0-9]/g, "");

  const formatDateForDisplay = (value: string) => {
    const digits = value.replace(/[^0-9]/g, "").slice(0, 8);
    if (digits.length <= 2) return digits;
    if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
  };

  const dateForBackend = (value: string) => {
    const match = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    return match ? `${match[3]}-${match[2]}-${match[1]}` : value;
  };

  const [form, setForm] = useState({
    jenis_bbm: "",
    jumlah_liter: "",
    harga_perliter: "",
    harga_total: "",
    kendaraan_id: "",
    tanggal_operasional: new Date().toISOString().slice(0, 10),
    tujuan: "",
    jarak_tempuh: "",
  });

  useEffect(() => {
    const loadKendaraans = async () => {
      try {
        const token = await AsyncStorage.getItem("token");
        const response = await axios.get(`${API_BASE_URL}/api/kendaraans`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = Array.isArray(response.data)
          ? response.data
          : Array.isArray(response.data.data)
            ? response.data.data
            : [];
        setKendaraans(data);
      } catch (error) {
        console.log("Gagal mengambil kendaraan:", error);
      }
    }; 
    loadKendaraans();
  }, []);

  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Izin Diperlukan", "Akses kamera diperlukan.");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        // Keep the original receipt details intact for OCR.
        allowsEditing: false,
        quality: 1,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const photo = result.assets[0];
        const imageFile = {
          uri: photo.uri,
          name: `struk_${Date.now()}.jpg`,
          type: "image/jpeg",
        };

        // Show the form immediately after the camera returns. OCR only fills
        // the fields; it must not control whether the form is rendered.
        setFileStruk(imageFile);
        // Keep the form usable even if OCR takes longer than expected.
        const success = await runOCRBackend(photo.uri);
        if (success) {
          setFileStruk(imageFile);
        } else {
          // Keep the photo so the user can complete the fields manually.
          Alert.alert("OCR Belum Berhasil", "Foto tersimpan, tetapi teks struk belum terbaca. Isi data secara manual atau foto ulang.", [
            { text: "Foto Ulang", onPress: () => setRetryCamera(true) },
            { text: "Batal", style: "cancel" },
          ]);
        }
      }
    } catch (e) {
      console.log("takePhoto error:", e);
    }
  };

  useEffect(() => {
    takePhoto();
  }, []);

  useEffect(() => {
    if (retryCamera) {
      setRetryCamera(false);
      setTimeout(() => takePhoto(), 500);
    }
  }, [retryCamera]);

  async function runOCRBackend(imageUri: string) {
    try {
      setScanning(true);
      setOcrResult("📤 Memproses Gambar & Analisis Akurasi..."); 

      const token = await AsyncStorage.getItem("token");
      const formData = new FormData();

      formData.append("image", {
        uri: Platform.OS === "ios" ? imageUri.replace("file://", "") : imageUri,
        name: `struk_${Date.now()}.jpg`,
        type: "image/jpeg",
      } as any);

      const res = await axios.post(`${API_BASE_URL}/api/ocr`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
        // Prevent the loading overlay from staying forever when the OCR
        // server is unreachable or takes too long to process the image.
        timeout: 30000,
      });

      console.log("--- DEBUG DATA DARI SERVER ---");
      console.log("Data Ekstraksi:", res.data.extracted_data);

      if (res.data.success && res.data.extracted_data) {
        // Some backend responses return extracted_data as a JSON string.
        // Normalize it first so the form does not read properties from a string.
        let extracted: any = res.data.extracted_data || {};
        if (typeof extracted === "string") {
          try {
            extracted = JSON.parse(extracted);
          } catch {
            extracted = {};
          }
        }

        const jenisBbm = extracted.nama_produk || extracted.jenis_bbm || "";
        const jumlahLiter = extracted.volume_liter ?? extracted.jumlah_liter ?? "";
        const hargaTotal = extracted.total_harga ?? extracted.harga_total ?? "";
        const hargaPerLiter =
          extracted.harga_perliter ?? extracted.harga_per_liter ??
          (Number(jumlahLiter) > 0 && Number(hargaTotal) > 0
            ? Number(hargaTotal) / Number(jumlahLiter)
            : "");

        setMetrics(res.data.metrics);
        setDebugImages(res.data.visual_debug);
        setRawText(res.data.raw_text || ""); 

        // --- AUTO-FILL DATA KE FORM ---
        // Menyesuaikan key dengan backend: nama_produk, volume_liter, total_harga
        setForm((current) => ({
          ...current,
          jenis_bbm: String(jenisBbm).toLowerCase(),
          jumlah_liter: String(jumlahLiter),
          harga_total: formatPrice(hargaTotal),
          harga_perliter: formatPrice(hargaPerLiter),
        }));
        setOcrLocked({
          jenis_bbm: Boolean(jenisBbm),
          jumlah_liter: Boolean(jumlahLiter),
          harga_total: Boolean(hargaTotal),
          harga_perliter: Boolean(hargaPerLiter),
        });
        setOcrConfirmed(false);

        setOcrResult(`✅ Selesai! Akurasi: ${res.data.metrics?.accuracy_score ?? "-"}`);
        return true;
      }
      return false;
    } catch (err: any) {
      const errorData = err.response?.data;
      console.log("OCR Error:", errorData || err.message);
      setRawText(errorData?.raw_text || "OCR gagal membaca teks dari foto.");
      setOcrResult(
        err.code === "ECONNABORTED"
          ? "OCR terlalu lama. Silakan isi data secara manual."
          : "OCR gagal. Silakan isi data secara manual."
      );
      return false;
    } finally {
      setScanning(false);
    }
  }

  const handleSave = async () => {
    if (!form.jumlah_liter || !form.harga_total || !form.jenis_bbm || !form.kendaraan_id || !form.tujuan || !fileStruk) {
      Alert.alert("Error", "Lengkapi data BBM, kendaraan, dan tujuan.");
      return;
    }

    try {
      setSaving(true);
      const token = await AsyncStorage.getItem("token");
      const operationalData = new FormData();
      operationalData.append("kendaraan_id", form.kendaraan_id);
      operationalData.append("tanggal_operasional", dateForBackend(form.tanggal_operasional));
      operationalData.append("tujuan", form.tujuan);
      operationalData.append("jarak_tempuh", form.jarak_tempuh || "0");

      const operationalResponse = await axios.post(`${API_BASE_URL}/api/operasionals`, operationalData, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 30000,
      });
      const operasionalId = operationalResponse.data?.id || operationalResponse.data?.data?.id;
      if (!operasionalId) throw new Error("Backend tidak mengembalikan operasional_id.");
      const formData = new FormData();

      formData.append("file_struk", {
        uri: fileStruk.uri,
        name: fileStruk.name,
        type: fileStruk.type,
      } as any);

      formData.append("jenis_bbm", form.jenis_bbm.toLowerCase()); 
      formData.append("jumlah_liter", form.jumlah_liter);
      formData.append("harga_total", unformatPrice(form.harga_total));
      formData.append("harga_perliter", unformatPrice(form.harga_perliter) || "0"); 
      formData.append("operasional_id", String(operasionalId));

      const response = await axios.post(`${API_BASE_URL}/api/riwayats`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
        timeout: 30000,
      });

      if (response.status === 200 || response.status === 201) {
        Alert.alert("Berhasil", "Data riwayat BBM berhasil disimpan.", [
          { text: "OK", onPress: () => router.back() }
        ]);
      }
    } catch (err: any) {
      console.log("Detail Error Simpan:", err.response?.data);
      const errorMsg = err.response?.data?.message || "Gagal menyimpan ke database.";
      Alert.alert("Error", errorMsg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        className="flex-1 bg-white px-6 py-4"
        contentContainerStyle={{ paddingBottom: 120 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text className="text-lg font-semibold text-primary mb-4">Tambah Riwayat BBM</Text>

        {/* --- AREA HASIL SCAN (FOTO DI ATAS TEKS) --- */}
       {!scanning && (debugImages?.processed_url || fileStruk?.uri) && (
  <View className="mb-6">
    <Text className="text-sm font-bold text-gray-700 mb-2 italic">📸 Foto Hasil Pemindaian (OCR):</Text>
    
    <View className="mb-4 overflow-hidden rounded-2xl border border-gray-200 shadow-sm bg-gray-100">
        {/* Tampilkan processed_url, jika gagal/hitam, gunakan fileStruk.uri (Foto Asli) */}
        <Image 
          source={{ 
            uri: debugImages?.processed_url || fileStruk?.uri
          }} 
          style={{ width: '100%', height: 300 }} 
          resizeMode="contain"
        />
        
        {metrics && (
            <View className="bg-gray-800 p-2">
                <Text className="text-white text-center text-xs font-bold">
                    Akurasi Mesin: {metrics.accuracy_score}
                </Text>
            </View>
        )}
    </View>

    {/* Teks Terdeteksi tetap di bawah */}
    {rawText !== "" && (
      <View className="p-4 bg-yellow-50 rounded-xl border border-yellow-200">
        <Text className="text-xs font-bold text-yellow-800 mb-2">📄 Teks Terdeteksi:</Text>
        <Text style={{ fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' }} className="text-[10px] text-gray-700">
          {rawText}
        </Text>
      </View>
    )}
  </View>
)}

        {/* --- FORM INPUT --- */}
        <Text className="text-text text-base font-semibold mb-1">
          Jenis BBM {ocrLocked.jenis_bbm && <Text className="text-emerald-600 text-xs">(Terbaca OCR)</Text>}
        </Text>
        <View className={`rounded-xl mb-3 border ${ocrLocked.jenis_bbm ? "bg-emerald-50 border-emerald-400" : "bg-white border-primary/50"}`}>
          <Picker
            selectedValue={form.jenis_bbm}
            enabled={!ocrLocked.jenis_bbm}
            onValueChange={(val) => setForm({ ...form, jenis_bbm: String(val) })}
          >
            <Picker.Item label="Pilih Jenis BBM" value="" />
            <Picker.Item label="Pertalite" value="pertalite" />
            <Picker.Item label="Pertamax" value="pertamax" />
            <Picker.Item label="Solar" value="solar" />
          </Picker>
        </View>

        <Text className="text-text text-base font-semibold mb-1">
          Jumlah Liter {ocrLocked.jumlah_liter && <Text className="text-emerald-600 text-xs">(Terbaca OCR)</Text>}
        </Text>
        <TextInput
          className={`rounded-xl p-4 mb-4 border ${ocrLocked.jumlah_liter ? "bg-emerald-50 border-emerald-400 text-emerald-900" : "bg-white border-primary/50"}`}
          keyboardType="numeric"
          editable={!ocrLocked.jumlah_liter}
          value={form.jumlah_liter}
          onChangeText={(val) => setForm({ ...form, jumlah_liter: val })}
        />

        <Text className="text-text text-base font-semibold mb-1">
          Harga Total {ocrLocked.harga_total && <Text className="text-emerald-600 text-xs">(Terbaca OCR)</Text>}
        </Text>
        <TextInput
          className={`rounded-xl p-4 mb-4 border ${ocrLocked.harga_total ? "bg-emerald-50 border-emerald-400 text-emerald-900" : "bg-white border-primary/50"}`}
          keyboardType="numeric"
          editable={!ocrLocked.harga_total}
          value={form.harga_total}
          onChangeText={(val) => setForm({ ...form, harga_total: formatPrice(val) })}
        />

        {Object.values(ocrLocked).some(Boolean) && !ocrConfirmed && (
          <View className="rounded-xl bg-amber-50 border border-amber-300 p-3 mb-4">
            <Text className="text-amber-800 text-xs font-medium mb-3">
              Periksa data hasil OCR. Apakah data sudah sesuai?
            </Text>
            <View className="flex-row gap-2">
              <TouchableOpacity
                onPress={() => setOcrConfirmed(true)}
                className="flex-1 rounded-lg bg-emerald-600 py-2 items-center"
              >
                <Text className="text-white text-xs font-semibold">Sesuai</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setOcrConfirmed(true);
                  setOcrLocked({
                    jenis_bbm: false,
                    jumlah_liter: false,
                    harga_total: false,
                    harga_perliter: false,
                  });
                }}
                className="flex-1 rounded-lg bg-orange-500 py-2 items-center"
              >
                <Text className="text-white text-xs font-semibold">Tidak, Ubah Manual</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <Text className="text-text text-base font-semibold mb-1">Kendaraan</Text>
        <View className="bg-white rounded-xl mb-3 border border-primary/50">
          <Picker
            selectedValue={form.kendaraan_id}
            onValueChange={(val) => setForm((current) => ({ ...current, kendaraan_id: String(val) }))}
          >
            <Picker.Item label="Pilih kendaraan" value="" />
            {kendaraans.map((item) => (
              <Picker.Item
                key={item.id}
                label={item.kode_kendaraan || item.kode || `Kendaraan ${item.id}`}
                value={String(item.id)}
              />
            ))}
          </Picker>
        </View>

        <Text className="text-text text-base font-semibold mb-1">Tanggal Operasional</Text>
        <TextInput
          className="bg-white rounded-xl p-4 mb-4 border border-primary/50"
          placeholder="DD/MM/YYYY"
          value={form.tanggal_operasional}
          onChangeText={(value) => setForm((current) => ({ ...current, tanggal_operasional: formatDateForDisplay(value) }))}
        />

        <Text className="text-text text-base font-semibold mb-1">Tujuan</Text>
        <TextInput
          className="bg-white rounded-xl p-4 mb-4 border border-primary/50"
          placeholder="Masukkan tujuan perjalanan"
          value={form.tujuan}
          onChangeText={(value) => setForm((current) => ({ ...current, tujuan: value }))}
        />

        <Text className="text-text text-base font-semibold mb-1">Jarak Tempuh (KM)</Text>
        <TextInput
          className="bg-white rounded-xl p-4 mb-4 border border-primary/50"
          placeholder="Contoh: 120"
          keyboardType="numeric"
          value={form.jarak_tempuh}
          onChangeText={(value) => setForm((current) => ({ ...current, jarak_tempuh: value }))}
        />

        <TouchableOpacity
          disabled={saving || scanning}
          onPress={handleSave}
          className={`rounded-2xl py-4 mt-8 items-center ${saving ? 'bg-gray-400' : 'bg-[#8B593E]'}`}
        >
          <Text className="text-white font-semibold text-base">
            {saving ? "Menyimpan..." : "Simpan Riwayat"}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {scanning && <LoadingOverlay message={ocrResult} />}
    </View>
  );
};

export default AddRiwayat;