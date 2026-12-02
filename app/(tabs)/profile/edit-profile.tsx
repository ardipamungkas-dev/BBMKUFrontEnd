import { API_BASE_URL } from "@/constants";
import { COLORS } from "@/constants/colors";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useNavigation } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

const EditProfile = () => {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    nomor_hp: "",
    alamat: "",
    jenis_kelamin: "",
  });

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = await AsyncStorage.getItem("token");
        if (!token) return;

        const res = await axios.get(`${API_BASE_URL}/api/user`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setForm({
          name: res.data.name || "",
          email: res.data.email || "",
          nomor_hp: res.data.nomor_hp || "",
          alamat: res.data.alamat || "",
          jenis_kelamin: res.data.jenis_kelamin || "",
        });
      } catch (err) {
        console.log("Gagal mengambil data user:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  const handleSave = async () => {
    try {
      setSaving(true);
      const token = await AsyncStorage.getItem("token");

      const res = await axios.put(`${API_BASE_URL}/api/user`, form, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 200) {
        Alert.alert("Berhasil", "Profil berhasil diperbarui", [
          { text: "OK", onPress: () => navigation.goBack() },
        ]);
      } else {
        Alert.alert("Error", "Gagal memperbarui profil");
      }
    } catch (err: any) {
      console.log("Error update:", err.response?.data || err.message);
      Alert.alert("Error", "Terjadi masalah pada server");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-gray-50 px-6 pt-8"
      contentContainerStyle={{ paddingBottom: 120 }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <Text className="text-2xl font-bold text-gray-800 mb-6">Edit Profil</Text>

      {/* Card Form */}
      <View className="bg-white p-6 rounded-3xl shadow-sm mb-8">
        {/* Input Nama */}
        <Text className="text-sm text-gray-600 mb-1">Nama Lengkap</Text>
        <TextInput
          className="bg-gray-50 rounded-xl p-4 mb-4 border border-gray-200 text-base"
          placeholder="Nama Lengkap"
          value={form.name}
          onChangeText={(val) => setForm({ ...form, name: val })}
        />

        {/* Input Email */}
        <Text className="text-sm text-gray-600 mb-1">Email</Text>
        <TextInput
          className="bg-gray-50 rounded-xl p-4 mb-4 border border-gray-200 text-base"
          placeholder="Email"
          keyboardType="email-address"
          value={form.email}
          onChangeText={(val) => setForm({ ...form, email: val })}
        />

        {/* Input Nomor HP */}
        <Text className="text-sm text-gray-600 mb-1">Nomor HP</Text>
        <TextInput
          className="bg-gray-50 rounded-xl p-4 mb-4 border border-gray-200 text-base"
          placeholder="No. Telepon"
          keyboardType="phone-pad"
          value={form.nomor_hp}
          onChangeText={(val) => setForm({ ...form, nomor_hp: val })}
        />

        {/* Input Alamat */}
        <Text className="text-sm text-gray-600 mb-1">Alamat</Text>
        <TextInput
          className="bg-gray-50 rounded-xl p-4 mb-4 border border-gray-200 text-base"
          placeholder="Alamat Lengkap"
          value={form.alamat}
          onChangeText={(val) => setForm({ ...form, alamat: val })}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
        />

        {/* Input Jenis Kelamin */}
        <Text className="text-sm text-gray-600 mb-2">Jenis Kelamin</Text>
        <View className="flex-row gap-4 mb-2">
          {["laki-laki", "perempuan"].map((gender) => {
            const active = form.jenis_kelamin === gender;
            return (
              <TouchableOpacity
                key={gender}
                onPress={() => setForm({ ...form, jenis_kelamin: gender })}
                className={`flex-1 py-3 rounded-xl border items-center ${
                  active
                    ? "bg-primary border-primary"
                    : "bg-gray-50 border-gray-300"
                }`}
              >
                <Text
                  className={`font-medium ${
                    active ? "text-white" : "text-gray-700"
                  }`}
                >
                  {gender === "laki-laki" ? "Laki-laki" : "Perempuan"}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Button Simpan */}
      <TouchableOpacity
        disabled={saving}
        onPress={handleSave}
        className={`bg-primary py-4 rounded-2xl items-center shadow-md mb-10 ${
          saving ? "opacity-80" : "opacity-100"
        }`}
        style={{
          shadowColor: COLORS.primary,
          shadowOpacity: 0.3,
          shadowRadius: 4,
          elevation: 3,
        }}
      >
        <Text className="text-white font-semibold text-base">
          {saving ? "Menyimpan..." : "Simpan Perubahan"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default EditProfile;
