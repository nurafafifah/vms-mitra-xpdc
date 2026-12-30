import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
      SafeAreaView,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { styles } from '../styles/vendor/rincian-saldo.styles';
import { apiRequest } from '../services/mitra-api';
import { useAppAlert } from '../components/app-alert-provider';

export default function RincianSaldoScreen() {
  const router = useRouter();
  const showAlert = useAppAlert();
  const [availableBalance, setAvailableBalance] = useState(0);
  const [frozenBalance, setFrozenBalance] = useState(0);

  useEffect(() => {
    apiRequest<{ available_balance: number; frozen_balance: number }>('vendor/wallet')
      .then((wallet) => {
        setAvailableBalance(Number(wallet.available_balance || 0));
        setFrozenBalance(Number(wallet.frozen_balance || 0));
      })
      .catch((error) => showAlert('Saldo gagal dimuat', error instanceof Error ? error.message : 'Coba lagi nanti.'));
  }, [showAlert]);

  const formatRupiah = (amount: number) => `Rp ${amount.toLocaleString('id-ID')}`;

  const handleWithdraw = () => {
    showAlert('Pencairan Belum Tersedia', 'Endpoint pencairan sedang ditunda. Saldo tidak dikirim ke server.');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      {/* Header Navigasi Kembali */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          style={styles.backButton}
          activeOpacity={0.75}
          onPress={() => router.back()}
        >
          <MaterialCommunityIcons name="arrow-left" size={22} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Rincian Saldo Aktif</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hero Card Saldo Utama */}
        <View style={styles.heroCard}>
          <View style={styles.heroTopBadge}>
            <MaterialCommunityIcons name="shield-check" size={16} color="#BAE6FD" />
            <Text style={styles.heroBadgeText}>Saldo Terverifikasi XPDC</Text>
          </View>

          <Text style={styles.heroLabel}>Saldo Tersedia Pencairan</Text>
          <Text style={styles.heroAmount}>{formatRupiah(availableBalance)}</Text>

          {/* Informasi Rekening Tujuan */}
          <View style={styles.bankInfoBox}>
            <View style={styles.bankIconCircle}>
              <MaterialCommunityIcons name="bank" size={20} color="#0284C7" />
            </View>
            <View style={styles.bankTextFlex}>
              <Text style={styles.bankLabel}>Rekening Tujuan Pencairan</Text>
              <Text style={styles.bankValue}>Rekening pencairan belum tersedia</Text>
            </View>
            <View style={styles.activePill}>
              <Text style={styles.activePillText}>Aktif</Text>
            </View>
          </View>

          {/* Tombol Tarik Saldo (Withdraw) */}
          <TouchableOpacity
            style={styles.withdrawButton}
            activeOpacity={0.85}
            onPress={handleWithdraw}
          >
            <MaterialCommunityIcons name="cash-fast" size={20} color="#0284C7" />
            <Text style={styles.withdrawButtonText}>Pencairan Belum Tersedia</Text>
          </TouchableOpacity>
        </View>

        {/* Ringkasan Status Pencairan */}
        <View style={styles.summaryGrid}>
          <View style={styles.summaryMiniCard}>
            <Text style={styles.miniLabel}>Dalam Proses Pencairan</Text>
            <Text style={styles.miniValue}>{formatRupiah(frozenBalance)}</Text>
            <Text style={styles.miniSub}>Saldo dibekukan</Text>
          </View>
          <View style={styles.summaryMiniCard}>
            <Text style={styles.miniLabel}>Total Dicairkan Bulan Ini</Text>
            <Text style={styles.miniValue}>—</Text>
            <Text style={styles.miniSubGreen}>Riwayat transaksi belum tersedia</Text>
          </View>
        </View>

        {/* Riwayat Mutasi Terbaru */}
        <View style={styles.mutationSection}>
          <Text style={styles.sectionTitle}>Riwayat Mutasi Terbaru</Text>

          <Text style={styles.mutationSub}>Riwayat mutasi belum tersedia dari API.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
