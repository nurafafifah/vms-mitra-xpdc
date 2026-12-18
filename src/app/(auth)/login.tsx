import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { styles } from "../../styles/auth/login.styles";

const OTP_EXPIRE_MS = 5 * 60 * 1000;

// GANTI URL API DI SINI
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "";

const destinations = [
  { id: "1", raw: "sales1@xpdcargo.id", label: "s***********1@xpdcargo.id" },
  { id: "2", raw: "sales5@xpdcargo.id", label: "s***********5@xpdcargo.id" },
  { id: "3", raw: "rekrutmen@xpdcargo.id", label: "r************n@xpdcargo.id" },
  { id: "4", raw: "nurafifahasanah6@gmail.com", label: "n******************6@gmail.com" },
];

export default function LoginScreen() {
  const router = useRouter();

  const [emailInput, setEmailInput] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [sentLabel, setSentLabel] = useState("");
  const [selectedId, setSelectedId] = useState("2");
  const [checkingOtp, setCheckingOtp] = useState(false);

  const [currentOtp, setCurrentOtp] = useState("");
  const [expiredAt, setExpiredAt] = useState<number | null>(null);

  // ENDPOINT KIRIM OTP
  const sendOtpApi = async (email: string, target: string) => {
    if (!API_URL) return false;
    try {
      const res = await fetch(`${API_URL}/auth/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, target }),
      });
      return res.ok;
    } catch {
      return false;
    }
  };

  // ENDPOINT VERIFIKASI OTP
  const verifyOtpApi = async (email: string, code: string) => {
    if (!API_URL) return null;
    try {
      const res = await fetch(`${API_URL}/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: code }),
      });
      if (!res.ok) return { valid: false };
      const data = await res.json().catch(() => ({}));
      return { valid: true, token: data?.token };
    } catch {
      return { valid: false };
    }
  };

  const triggerOtp = async (rawTarget: string, label: string) => {
    const cleanEmail = emailInput.trim().toLowerCase();
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    setOtpCode("");
    setCurrentOtp(code);
    setExpiredAt(Date.now() + OTP_EXPIRE_MS);
    setSentLabel(label);

    const ok = await sendOtpApi(cleanEmail, rawTarget);
    if (!ok) {
      console.warn(`[OTP] ${rawTarget} -> ${code} (5 menit)`);
    }
  };

  const openDestinationModal = () => {
    if (!emailInput.trim()) {
      Alert.alert("Perhatian", "Harap masukkan Username / Email Login terlebih dahulu!");
      return;
    }
    setModalOpen(true);
  };

  const onSelectDestination = async (item: (typeof destinations)[number]) => {
    setSelectedId(item.id);
    setModalOpen(false);
    await triggerOtp(item.raw, item.label);
  };

  const onResendOtp = async () => {
    if (!emailInput.trim()) {
      Alert.alert("Perhatian", "Harap masukkan Username / Email Login terlebih dahulu!");
      return;
    }
    const chosen = destinations.find((d) => d.id === selectedId) ?? destinations[3];
    await triggerOtp(chosen.raw, chosen.label);
  };

  const goDashboard = (email: string, token?: string) => {
    setOtpCode("");
    setCurrentOtp("");
    setExpiredAt(null);

    try {
      localStorage?.setItem("vendorName", email);
      localStorage?.setItem("isLogin", "true");
      if (token) localStorage?.setItem("authToken", token);
    } catch {}

    if (email === "nurafifahhasanah5@gmail.com") {
      Alert.alert("Login Berhasil", "Selamat datang, Admin XPDC!");
      router.replace("/(admin-tabs)" as any);
    } else if (email === "nurafifahasanah6@gmail.com" || email === "nurafifahasanah06@gmail.com") {
      Alert.alert("Login Berhasil", "Selamat datang, Mitra Vendor!");
      router.replace("/(vendor-tabs)" as any);
    } else {
      Alert.alert("Login Berhasil", "Mengalihkan ke Dashboard...");
      router.replace("/(vendor-tabs)" as any);
    }
  };

  const onChangeOtp = async (val: string) => {
    setOtpCode(val);
    if (val.length !== 6 || checkingOtp) return;

    const cleanEmail = emailInput.trim().toLowerCase();
    setCheckingOtp(true);

    try {
      const apiRes = await verifyOtpApi(cleanEmail, val);
      if (apiRes !== null) {
        if (!apiRes.valid) {
          Alert.alert("Gagal", "Kode OTP salah, mohon dicoba kirimkan kembali");
          setOtpCode("");
          return;
        }
        goDashboard(cleanEmail, apiRes.token);
        return;
      }

      const expired = expiredAt === null || Date.now() > expiredAt;
      if (!currentOtp || expired || val !== currentOtp) {
        Alert.alert("Gagal", "Kode OTP salah, mohon dicoba kirimkan kembali");
        setOtpCode("");
        return;
      }

      goDashboard(cleanEmail);
    } finally {
      setCheckingOtp(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.bgContainer}>
        <Image
          source={require("../../../assets/images/LOGO XPDC.jpeg")}
          style={styles.bgImage}
          resizeMode="stretch"
        />
        <View style={styles.overlay} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.headerTextContainer}>
                <Text style={styles.brandName}>XPDC</Text>
                <Text style={styles.brandSub}>PT. XENTRA PLATFORM DIGITAL CARGO</Text>
              </View>
              <View style={styles.logoBox}>
                <Image
                  source={require("../../../assets/images/logo xpdc.png")}
                  style={styles.logoImage}
                  resizeMode="contain"
                />
              </View>
            </View>

            <View style={styles.welcomeSection}>
              <Text style={styles.welcomeSmall}>SELAMAT DATANG KEMBALI</Text>
              <Text style={styles.title}>Masuk ke akun Anda</Text>
              <Text style={styles.subtitle}>
                Gunakan email terdaftar dan kode OTP untuk melanjutkan ke dashboard.
              </Text>
            </View>

            <View style={styles.inputSection}>
              <Text style={styles.inputLabel}>Username / Email Login</Text>
              <TextInput
                style={styles.input}
                placeholder="nama@perusahaan.com"
                placeholderTextColor="#9CA3AF"
                keyboardType="email-address"
                autoCapitalize="none"
                value={emailInput}
                onChangeText={setEmailInput}
              />
            </View>

            <View style={styles.inputSection}>
              <Text style={styles.inputLabel}>Kode OTP</Text>
              <View style={styles.otpRow}>
                <TextInput
                  style={styles.otpInput}
                  placeholder="••••••"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="number-pad"
                  maxLength={6}
                  value={otpCode}
                  onChangeText={onChangeOtp}
                />
                <TouchableOpacity style={styles.otpButton} onPress={openDestinationModal}>
                  <Text style={styles.otpButtonText}>Kirim OTP</Text>
                </TouchableOpacity>
              </View>
              {sentLabel ? (
                <Text style={styles.hintTargetText}>
                  - OTP dikirim ke: <Text style={styles.hintTargetBold}>{sentLabel}</Text>
                </Text>
              ) : (
                <Text style={styles.hintText}>
                  - Login otomatis setelah 6 digit dimasukkan
                </Text>
              )}
            </View>

            <TouchableOpacity style={styles.resendButton} onPress={onResendOtp}>
              <Text style={styles.resendText}>Kirim ulang email verifikasi</Text>
            </TouchableOpacity>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Belum punya akun? </Text>
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => router.push("/(auth)/register" as any)}
              >
                <Text style={styles.footerLink}>Daftar sekarang</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        animationType="fade"
        transparent={true}
        visible={modalOpen}
        onRequestClose={() => setModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.otpModalCard}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setModalOpen(false)}
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>

            <Text style={styles.otpModalTitle}>Pilih Metode Verifikasi OTP</Text>

            {destinations.map((item) => {
              const active = selectedId === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.85}
                  style={[
                    styles.otpOptionBtn,
                    active ? styles.otpOptionBtnSelected : styles.otpOptionBtnDefault,
                  ]}
                  onPress={() => onSelectDestination(item)}
                >
                  <MaterialCommunityIcons name="email" size={18} color="#0369A1" />
                  <Text style={styles.otpOptionText}>{item.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </Modal>
    </View>
  );
}