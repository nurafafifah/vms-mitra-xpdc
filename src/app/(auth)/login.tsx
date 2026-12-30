import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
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
import { useAppAlert } from "../../components/app-alert-provider";
import { apiRequest, saveVendorDisplayName, setAuthToken } from "../../services/mitra-api";

type OtpDestination = { id: string; label: string; type: "email" | "phone" };

export default function LoginScreen() {
  const router = useRouter();
  const showAlert = useAppAlert();
  const [emailInput, setEmailInput] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpFocused, setOtpFocused] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [destinations, setDestinations] = useState<OtpDestination[]>([]);
  const [sentLabel, setSentLabel] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [loadingDestinations, setLoadingDestinations] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [checkingOtp, setCheckingOtp] = useState(false);

  const triggerOtp = async (destination: OtpDestination) => {
    const email = emailInput.trim().toLowerCase();
    setSendingOtp(true);
    try {
      await apiRequest("auth/send-otp", {
        method: "POST",
        authenticated: false,
        body: JSON.stringify({ email, access_id: destination.id }),
      });
      setSelectedId(destination.id);
      setSentLabel(destination.label);
      setOtpCode("");
      setModalOpen(false);
    } catch (error) {
      showAlert("OTP gagal dikirim", error instanceof Error ? error.message : "Coba lagi.");
    } finally {
      setSendingOtp(false);
    }
  };

  const openDestinationModal = async () => {
    if (!emailInput.trim()) {
      showAlert("Perhatian", "Masukkan email login terlebih dahulu.");
      return;
    }
    const email = emailInput.trim().toLowerCase();
    setLoadingDestinations(true);
    try {
      const result = await apiRequest<{ destinations: OtpDestination[] }>(
        `auth/otp-destinations?email=${encodeURIComponent(email)}`,
        { authenticated: false }
      );
      if (!result.destinations.length) {
        showAlert("Tujuan OTP tidak tersedia", "Hubungi admin untuk mengaktifkan tujuan OTP akun ini.");
        return;
      }
      setDestinations(result.destinations);
      setModalOpen(true);
    } catch (error) {
      showAlert("Tidak bisa memuat tujuan OTP", error instanceof Error ? error.message : "Coba lagi.");
    } finally {
      setLoadingDestinations(false);
    }
  };

  const onSelectDestination = async (destination: OtpDestination) => triggerOtp(destination);

  const onResendOtp = async () => {
    const destination = destinations.find((item) => item.id === selectedId);
    if (!destination) {
      await openDestinationModal();
      return;
    }
    await triggerOtp(destination);
  };

  const onChangeOtp = async (value: string) => {
    const code = value.replace(/\D/g, "").slice(0, 6);
    setOtpCode(code);
    if (code.length !== 6 || checkingOtp) return;

    setCheckingOtp(true);
    try {
      const session = await apiRequest<{
        token: string;
        user: { name: string; email: string };
      }>("auth/verify-otp", {
        method: "POST",
        authenticated: false,
        body: JSON.stringify({ email: emailInput.trim().toLowerCase(), otp: code }),
      });
      if (!session.token) throw new Error("Server tidak mengembalikan token sesi.");
      await setAuthToken(session.token);
      const displayName = session.user?.name || session.user?.email || emailInput.trim();
      saveVendorDisplayName(displayName);
      showAlert("Login berhasil", `Selamat datang, ${displayName}.`);
      router.replace("/(vendor-tabs)" as any);
    } catch (error) {
      showAlert("Login gagal", error instanceof Error ? error.message : "Kode OTP tidak valid.");
      setOtpCode("");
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
          <View style={styles.cardRow}>
            <View style={styles.card}>
              <View style={styles.cardContent}>
                <View style={styles.cardHeader}>
                  <View style={styles.headerTextContainer}>
                    <Text style={styles.brandName}>XPDC</Text>
                    <Text style={styles.brandSub}>PT Xentra Platform Digital Cargo</Text>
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
                  <Text style={styles.welcomeSmall}>Akses mitra</Text>
                  <Text style={styles.title}>Masuk ke akun Anda</Text>
                  <Text style={styles.subtitle}>
                    Masukkan email terdaftar dan kode OTP untuk masuk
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
                    <View style={styles.otpBoxes}>
                      {Array.from({ length: 6 }, (_, index) => {
                        const isActive = otpFocused && index === Math.min(otpCode.length, 5);
                        const isFilled = Boolean(otpCode[index]);

                        return (
                          <View
                            key={index}
                            style={[
                              styles.otpDigitBox,
                              isFilled && styles.otpDigitBoxFilled,
                              isActive && styles.otpDigitBoxActive,
                            ]}
                          >
                            <Text accessible={false} style={styles.otpDigitText}>
                              {otpCode[index] || ""}
                            </Text>
                          </View>
                        );
                      })}
                      <TextInput
                        style={styles.otpCaptureInput}
                        accessibilityLabel="Kode OTP"
                        accessibilityHint="Masukkan enam digit kode"
                        autoComplete="one-time-code"
                        inputMode="numeric"
                        keyboardType="number-pad"
                        maxLength={6}
                        value={otpCode}
                        onChangeText={onChangeOtp}
                        onFocus={() => setOtpFocused(true)}
                        onBlur={() => setOtpFocused(false)}
                        editable={!checkingOtp}
                      />
                    </View>
                    <TouchableOpacity
                      style={[styles.otpButton, loadingDestinations && styles.otpButtonDisabled]}
                      onPress={openDestinationModal}
                      disabled={loadingDestinations}
                    >
                      <Text style={styles.otpButtonText}>
                        {loadingDestinations ? "Memuat..." : "Kirim OTP"}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  {sentLabel ? (
                    <Text style={styles.hintTargetText}>
                      OTP dikirim ke: <Text style={styles.hintTargetBold}>{sentLabel}</Text>
                    </Text>
                  ) : (
                    <Text style={styles.hintText}>
                      Login otomatis setelah enam digit dimasukkan
                    </Text>
                  )}
                </View>

                <TouchableOpacity style={styles.resendButton} onPress={onResendOtp}>
                  <Text style={styles.resendText}>Kirim ulang OTP</Text>
                </TouchableOpacity>

                <View style={styles.footer}>
                  <Text style={styles.footerText}>Belum punya akun? </Text>
                  <TouchableOpacity
                    activeOpacity={0.75}
                    onPress={() => showAlert("Pendaftaran Ditunda", "Endpoint registrasi mitra belum tersedia.")}
                  >
                    <Text style={styles.footerLink}>Daftar sekarang</Text>
                  </TouchableOpacity>
                </View>
              </View>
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
                  sendingOtp && styles.otpOptionBtnDisabled,
                  ]}
                  onPress={() => onSelectDestination(item)}
                disabled={sendingOtp}
                >
                  <MaterialCommunityIcons name="email" size={18} color="#0369A1" />
                <Text style={styles.otpOptionText}>
                  {sendingOtp && active ? "Mengirim..." : item.label}
                </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </Modal>
    </View>
  );
}
