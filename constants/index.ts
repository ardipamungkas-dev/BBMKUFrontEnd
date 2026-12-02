import {
    default as onboarding1,
    default as onboarding2,
    default as onboarding3,
} from "@/assets/images/logo.png";

// IP laptop yang sesuai dengan jaringan lokal Anda.
// HP Android harus berada di jaringan Wi‑Fi yang sama agar bisa mengakses ini.
export let API_BASE_URL = "http://192.168.100.192:8000";

export const setApiBaseUrl = (url: string) => {
  API_BASE_URL = url.replace(/\/$/, "");
};

export const getApiUrl = (path: string) => `${API_BASE_URL}${path}`;

export const images = {
  onboarding1,
  onboarding2,
  onboarding3,
};

export const onboarding = [
  {
    id: 1,
    title: "Pantau Penggunaan BBM Kendaraan Operasional",
    description:
      "BBMKu membantu perusahaan memonitor konsumsi bahan bakar setiap kendaraan secara real-time dan efisien.",
    image: images.onboarding1,
  },
  {
    id: 2,
    title: "Scan Struk BBM dengan Teknologi OCR",
    description:
      "Cukup ambil foto struk pengisian BBM, sistem kami akan otomatis membaca dan mencatat data pembelian Anda.",
    image: images.onboarding2,
  },
  {
    id: 3,
    title: "Data Lebih Akurat, Manajemen Lebih Mudah",
    description:
      "Dapatkan laporan terperinci tentang penggunaan BBM untuk setiap kendaraan, guna mendukung keputusan operasional yang lebih tepat.",
    image: images.onboarding3,
  },
];
