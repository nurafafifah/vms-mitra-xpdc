import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Image, SafeAreaView, ScrollView, Text, TouchableOpacity, View } from "react-native";

// Panggil file styles 
import { styles } from "./index.styles";

export default function AdminDashboardScreen() {
  // =========================================================================
  // STATE DATA: Tempat menyimpan data sementara yang nanti diambil dari API
  // =========================================================================
  const [isLoading, setIsLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState({
    totalVendor: 0,
    rataSla: 0,
    totalArmada: 0,
    orderBelumDialokasi: 0,
    orderSedangJalan: 0,
    orderSelesai: 0,
  });

  // =========================================================================
  // LOGIKA API: Fungsi ini akan dijalankan otomatis saat halaman pertama dibuka
  // =========================================================================
  useEffect(() => {
    // Simulasi memanggil data dari API (Tim IT)
    setTimeout(() => {
      setDashboardData({
        totalVendor: 42,
        rataSla: 94.5,
        totalArmada: 156,
        orderBelumDialokasi: 12,
        orderSedangJalan: 38,
        orderSelesai: 105,
      });
      setIsLoading(false);
    }, 1000);
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerTextContainer}>
          <Text style={styles.welcomeText}>SELAMAT DATANG,</Text>
          <Text style={styles.companyName}>Ammar - Divisi VMS XPDC</Text>
        </View>
        <Image
          source={require("../../../assets/images/LOGO XPDC.jpeg")}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        {isLoading ? (
          <View style={{ marginTop: 50, alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#0D69BF" />
            <Text style={{ marginTop: 10, color: "#6b7280" }}>Memuat data VMS...</Text>
          </View>
        ) : (
          <>
            <View style={styles.slaCard}>
              <Text style={styles.slaTitle}>Ringkasan Ekosistem Vendor</Text>
              <View style={styles.slaRow}>
                <View style={styles.slaScoreContainer}>
                  <Text style={styles.slaScore}>{dashboardData.totalVendor}</Text>
                  <Text style={styles.slaPercent}> Vendor</Text>
                </View>
                <View style={styles.slaBadge}>
                  <Text style={styles.slaBadgeText}>Aktif Tersedia</Text>
                </View>
              </View>
              <View style={styles.divider} />
              <View style={styles.financeRow}>
                <View>
                  <Text style={styles.financeLabel}>Rata-rata SLA Vendor</Text>
                  <Text style={styles.financeValue}>{dashboardData.rataSla}% (Baik)</Text>
                </View>
                <View>
                  <Text style={styles.financeLabel}>Total Armada</Text>
                  <Text style={styles.financeValue}>{dashboardData.totalArmada} Unit</Text>
                </View>
              </View>
            </View>

            <Text style={styles.sectionTitle}>Pantauan Operasional HARI INI</Text>
            <View style={styles.orderStatusContainer}>
              <View style={[styles.orderCard, { borderLeftColor: "#f97316" }]}>
                <Text style={styles.orderCardLabel}>Belum Dialokasi</Text>
                <Text style={[styles.orderCardValue, { color: "#f97316" }]}>{dashboardData.orderBelumDialokasi}</Text>
              </View>
              <View style={[styles.orderCard, { borderLeftColor: "#3b82f6", marginHorizontal: 8 }]}>
                <Text style={styles.orderCardLabel}>Sedang Jalan</Text>
                <Text style={[styles.orderCardValue, { color: "#3b82f6" }]}>{dashboardData.orderSedangJalan}</Text>
              </View>
              <View style={[styles.orderCard, { borderLeftColor: "#22c55e" }]}>
                <Text style={styles.orderCardLabel}>Selesai (POD)</Text>
                <Text style={[styles.orderCardValue, { color: "#22c55e" }]}>{dashboardData.orderSelesai}</Text>
              </View>
            </View>

            <Text style={styles.sectionTitle}>Alat Manajemen VMS</Text>
            <View style={styles.menuGrid}>
              
              <TouchableOpacity style={styles.menuItem}>
                <View style={styles.iconContainer}>
                  <MaterialCommunityIcons name="office-building-marker-outline" size={24} color="#0D69BF" />
                </View>
                <Text style={styles.menuText}>Database Vendor</Text>
              </TouchableOpacity>

              {/* Rute sudah diperbaiki ke /order (Tanpa tanda kurung admin-tabs) */}
              <Link href="/order" asChild>
                <TouchableOpacity style={styles.menuItem}>
                  <View style={styles.iconContainer}>
                    <MaterialCommunityIcons name="clipboard-arrow-right-outline" size={24} color="#0D69BF" />
                  </View>
                  <Text style={styles.menuText}>Alokasi Pesanan</Text>
                </TouchableOpacity>
              </Link>

              <TouchableOpacity style={styles.menuItem}>
                <View style={styles.iconContainer}>
                  <MaterialCommunityIcons name="map-marker-radius-outline" size={24} color="#0D69BF" />
                </View>
                <Text style={styles.menuText}>Live Monitoring</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuItem}>
                <View style={styles.iconContainer}>
                  <Ionicons name="receipt-outline" size={24} color="#0D69BF" />
                </View>
                <Text style={styles.menuText}>Verifikasi Tagihan</Text>
              </TouchableOpacity>

            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}