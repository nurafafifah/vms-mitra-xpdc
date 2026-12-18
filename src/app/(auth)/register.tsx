import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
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

import { styles } from "../../styles/auth/register.styles";

// GANTI URL API DI SINI
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "";

type DocType = "nib" | "npwp";

type PickedDoc = {
  name: string;
  uri: string;
  mimeType?: string | null;
};

const LOCATION_OPTIONS = [
  "DKI Jakarta — Jakarta Utara",
  "DKI Jakarta — Jakarta Barat",
  "Banten — Kota Tangerang",
  "Jawa Barat — Kota Bandung",
  "Jawa Tengah — Kota Semarang",
  "Jawa Timur — Kota Surabaya",
];

export default function RegisterScreen() {
  const router = useRouter();

  const [companyName, setCompanyName] = useState("");
  const [address, setAddress] = useState("");
  const [location, setLocation] = useState("");
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  const [nibDoc, setNibDoc] = useState<PickedDoc | null>(null);
  const [npwpDoc, setNpwpDoc] = useState<PickedDoc | null>(null);
  const [referralCode, setReferralCode] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const setDocByType = (type: DocType, doc: PickedDoc) => {
    if (type === "nib") {
      setNibDoc(doc);
    } else {
      setNpwpDoc(doc);
    }
  };

  const pickFromGallery = async (type: DocType) => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        "Izin Galeri Diperlukan",
        "Aktifkan izin akses galeri/foto di pengaturan HP untuk memilih dokumen."
      );
      return;
    }

    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: false,
      quality: 0.85,
    });

    if (res.canceled || !res.assets?.length) return;

    const asset = res.assets[0];
    const fileName =
      asset.fileName || asset.uri.split("/").pop() || `${type}-${Date.now()}.jpg`;

    setDocByType(type, {
      name: fileName,
      uri: asset.uri,
      mimeType: asset.mimeType,
    });
  };

  const pickFromFolder = async (type: DocType) => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/jpeg", "image/png"],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (res.canceled || !res.assets?.length) return;

      const file = res.assets[0];
      setDocByType(type, {
        name: file.name,
        uri: file.uri,
        mimeType: file.mimeType,
      });
    } catch {
      Alert.alert("Gagal Membuka Folder", "Tidak dapat mengakses folder file di perangkat.");
    }
  };

  const onPickDoc = (type: DocType) => {
    const label = type === "nib" ? "NIB / SIUP" : "NPWP perusahaan";
    Alert.alert(
      `Pilih Sumber File (${label})`,
      "Pilih file dari galeri foto atau folder penyimpanan HP:",
      [
        { text: "Galeri Foto", onPress: () => pickFromGallery(type) },
        { text: "Folder / File HP", onPress: () => pickFromFolder(type) },
        { text: "Batal", style: "cancel" },
      ]
    );
  };

  // ENDPOINT REGISTRASI MITRA VENDOR
  const submitRegistrationApi = async () => {
    if (!API_URL || !nibDoc || !npwpDoc) return false;

    const formData = new FormData();
    formData.append("company_name", companyName.trim());
    formData.append("address", address.trim());
    formData.append("location", location.trim());
    formData.append("phone", phone.trim());
    formData.append("email", email.trim().toLowerCase());
    if (referralCode.trim()) {
      formData.append("referral_code", referralCode.trim());
    }

    formData.append("nib_document", {
      uri: nibDoc.uri,
      name: nibDoc.name,
      type: nibDoc.mimeType || "application/octet-stream",
    } as any);

    formData.append("npwp_document", {
      uri: npwpDoc.uri,
      name: npwpDoc.name,
      type: npwpDoc.mimeType || "application/octet-stream",
    } as any);

    try {
      const res = await fetch(`${API_URL}/vendor/register`, {
        method: "POST",
        body: formData,
      });
      return res.ok;
    } catch {
      return false;
    }
  };

  const onSubmit = async () => {
    if (submitting) return;

    if (
      !companyName.trim() ||
      !address.trim() ||
      !location.trim() ||
      !phone.trim() ||
      !email.trim() ||
      !nibDoc ||
      !npwpDoc
    ) {
      Alert.alert(
        "Data Belum Lengkap",
        "Lengkapi seluruh field bertanda (*) termasuk dokumen NIB/SIUP dan NPWP mitra vendor."
      );
      return;
    }

    setSubmitting(true);
    try {
      const apiOk = await submitRegistrationApi();
      if (API_URL && !apiOk) {
        Alert.alert("Gagal Mengirim", "Pendaftaran gagal dikirim ke server, coba lagi.");
        return;
      }

      try {
        localStorage?.setItem("vendorName", companyName.trim());
      } catch {}

      Alert.alert(
        "Pendaftaran Mitra Vendor Terkirim",
        `Pengajuan kemitraan untuk ${companyName.trim()} telah diterima. Tim XPDC akan memproses pendaftaran mitra vendor Anda setelah data diverifikasi.`,
        [
          {
            text: "Ke Halaman Login",
            onPress: () => router.replace("/(auth)/login" as any),
          },
        ]
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.flexOne}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.sheetCard}>
            <View style={styles.brandHeader}>
              <View>
                <Text style={styles.brandTitle}>XPDC</Text>
                <Text style={styles.brandSubtitle}>PT. XENTRA PLATFORM DIGITAL CARGO</Text>
              </View>
              <Image
                source={require("../../../assets/images/logo xpdc.png")}
                style={styles.logoImage}
                resizeMode="contain"
              />
            </View>

            <Text style={styles.kickerText}>REGISTRASI MITRA VENDOR</Text>
            <Text style={styles.pageTitle}>Daftar Mitra Vendor</Text>
            <Text style={styles.pageDesc}>
              Lengkapi data perusahaan dan dokumen pendukung mitra vendor. Tim XPDC akan
              memproses pendaftaran Anda setelah data dikirim.
            </Text>

            <View style={styles.divider} />

            <View style={styles.sectionHeadingRow}>
              <View style={styles.sectionAccent} />
              <Text style={styles.sectionHeadingText}>Informasi perusahaan</Text>
            </View>

            <Text style={styles.fieldLabel}>
              Nama perusahaan <Text style={styles.requiredStar}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Contoh: PT Maju Jaya Logistik"
              placeholderTextColor="#94A3B8"
              value={companyName}
              onChangeText={setCompanyName}
            />

            <Text style={styles.fieldLabel}>
              Alamat perusahaan <Text style={styles.requiredStar}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Masukkan alamat lengkap perusahaan"
              placeholderTextColor="#94A3B8"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              value={address}
              onChangeText={setAddress}
            />

            <Text style={styles.fieldLabel}>
              Lokasi perusahaan <Text style={styles.requiredStar}>*</Text>
            </Text>
            <TouchableOpacity
              style={styles.input}
              activeOpacity={0.8}
              onPress={() => setLocationModalOpen(true)}
            >
              <Text style={location ? styles.inputValueText : styles.placeholderText}>
                {location || "Pilih provinsi, kota, atau area"}
              </Text>
            </TouchableOpacity>
            <Text style={styles.helperCaption}>Klik field untuk mencari lokasi perusahaan.</Text>

            <Text style={styles.fieldLabel}>
              Nomor telepon <Text style={styles.requiredStar}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              placeholder="08xxxxxxxxxxx"
              placeholderTextColor="#94A3B8"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />

            <Text style={styles.fieldLabel}>
              Email perusahaan <Text style={styles.requiredStar}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              placeholder="info@perusahaan.com"
              placeholderTextColor="#94A3B8"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />

            <View style={styles.divider} />

            <View style={styles.sectionHeadingRow}>
              <View style={styles.sectionAccent} />
              <Text style={styles.sectionHeadingText}>Dokumen pendukung</Text>
            </View>

            <View style={styles.docBox}>
              <View style={styles.docTopRow}>
                <MaterialCommunityIcons name="file-document-outline" size={20} color="#0284C7" />
                <Text style={styles.docLabel}>
                  NIB / SIUP <Text style={styles.requiredStar}>*</Text>
                </Text>
              </View>
              <View style={styles.filePickerBar}>
                <TouchableOpacity
                  style={styles.chooseFileBtn}
                  activeOpacity={0.8}
                  onPress={() => onPickDoc("nib")}
                >
                  <Text style={styles.chooseFileBtnText}>Choose File</Text>
                </TouchableOpacity>
                <Text style={styles.fileNameText} numberOfLines={1}>
                  {nibDoc?.name || "No file chosen"}
                </Text>
              </View>
              <Text style={styles.helperCaption}>PDF, JPG, JPEG, atau PNG.</Text>
            </View>

            <View style={styles.docBox}>
              <View style={styles.docTopRow}>
                <MaterialCommunityIcons name="file-certificate-outline" size={20} color="#0284C7" />
                <Text style={styles.docLabel}>
                  NPWP perusahaan <Text style={styles.requiredStar}>*</Text>
                </Text>
              </View>
              <View style={styles.filePickerBar}>
                <TouchableOpacity
                  style={styles.chooseFileBtn}
                  activeOpacity={0.8}
                  onPress={() => onPickDoc("npwp")}
                >
                  <Text style={styles.chooseFileBtnText}>Choose File</Text>
                </TouchableOpacity>
                <Text style={styles.fileNameText} numberOfLines={1}>
                  {npwpDoc?.name || "No file chosen"}
                </Text>
              </View>
              <Text style={styles.helperCaption}>Pastikan dokumen mudah dibaca.</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.sectionHeadingRow}>
              <View style={styles.sectionAccent} />
              <Text style={styles.sectionHeadingText}>Kode referral</Text>
            </View>

            <Text style={styles.fieldLabel}>
              Kode referral <Text style={styles.optionalText}>(opsional)</Text>
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Contoh: CPV15V"
              placeholderTextColor="#94A3B8"
              autoCapitalize="characters"
              value={referralCode}
              onChangeText={setReferralCode}
            />

            <TouchableOpacity
              style={styles.submitButton}
              activeOpacity={0.85}
              disabled={submitting}
              onPress={onSubmit}
            >
              <Text style={styles.submitButtonText}>
                {submitting ? "Mengirim..." : "Kirim pendaftaran"}
              </Text>
            </TouchableOpacity>

            <View style={styles.loginFooterRow}>
              <Text style={styles.loginFooterText}>Sudah punya akun mitra vendor? </Text>
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => router.replace("/(auth)/login" as any)}
              >
                <Text style={styles.loginFooterLink}>Login di sini</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={locationModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setLocationModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Pilih Lokasi Perusahaan</Text>
              <TouchableOpacity onPress={() => setLocationModalOpen(false)}>
                <MaterialCommunityIcons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>
            {LOCATION_OPTIONS.map((item) => (
              <TouchableOpacity
                key={item}
                style={styles.locationOption}
                onPress={() => {
                  setLocation(item);
                  setLocationModalOpen(false);
                }}
              >
                <Text style={styles.locationOptionText}>{item}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>
    </View>
  );
}