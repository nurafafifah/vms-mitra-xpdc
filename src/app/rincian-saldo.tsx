import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
    Alert,
    SafeAreaView,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { styles } from '../styles/vendor/rincian-saldo.styles';

interface MutationItem {
  id: string;
  title: string;
  reference: string;
  date: string;
  amount: string;
  type: 'in' | 'out';
  status: 'Selesai' | 'Diproses';
}

const MUTATION_HISTORY: MutationItem[] = [
  {
    id: 'mut-1',
    title: 'Pembayaran Order FTL #XPDC-20261102-008',
    reference: 'INV-XPDC-8821',
    date: '02 Nov 2026 • 11:15 WIB',
    amount: '+ Rp 2.000.000',
    type: 'in',
    status: 'Selesai',
  },
  {
    id: 'mut-2',
    title: 'Pembayaran Order FTL #XPDC-20261029-014',
    reference: 'INV-XPDC-8790',
    date: '29 Okt 2026 • 16:40 WIB',
    amount: '+ Rp 3.500.000',
    type: 'in',
    status: 'Selesai',
  },
  {
    id: 'mut-3',
    title: 'Penarikan Dana ke Rekening BCA',
    reference: 'WD-XPDC-4410',
    date: '25 Okt 2026 • 09:20 WIB',
    amount: '- Rp 1.000.000',
    type: 'out',
    status: 'Selesai',
  },
];

export default function RincianSaldoScreen() {
  const router = useRouter();
  const [availableBalance] = useState('Rp 4.500.000');

  const handleWithdraw = () => {
    Alert.alert(
      'Konfirmasi Tarik Saldo',
      `Ajukan pencairan saldo sebesar ${availableBalance} ke rekening BCA •••• 7890 (1234567890)?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Ajukan Pencairan',
          onPress: () =>
            Alert.alert(
              'Pengajuan Terkirim',
              'Permintaan tarik saldo sedang diproses oleh tim keuangan XPDC.'
            ),
        },
      ]
    );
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
          <Text style={styles.heroAmount}>{availableBalance}</Text>

          {/* Informasi Rekening Tujuan */}
          <View style={styles.bankInfoBox}>
            <View style={styles.bankIconCircle}>
              <MaterialCommunityIcons name="bank" size={20} color="#0284C7" />
            </View>
            <View style={styles.bankTextFlex}>
              <Text style={styles.bankLabel}>Rekening Tujuan Pencairan</Text>
              <Text style={styles.bankValue}>BCA •••• 7890 (1234567890)</Text>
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
            <Text style={styles.withdrawButtonText}>Tarik Saldo (Withdraw)</Text>
          </TouchableOpacity>
        </View>

        {/* Ringkasan Status Pencairan */}
        <View style={styles.summaryGrid}>
          <View style={styles.summaryMiniCard}>
            <Text style={styles.miniLabel}>Dalam Proses Pencairan</Text>
            <Text style={styles.miniValue}>Rp 0</Text>
            <Text style={styles.miniSub}>Tidak ada antrean</Text>
          </View>
          <View style={styles.summaryMiniCard}>
            <Text style={styles.miniLabel}>Total Dicairkan Bulan Ini</Text>
            <Text style={styles.miniValue}>Rp 1.000.000</Text>
            <Text style={styles.miniSubGreen}>1 transaksi berhasil</Text>
          </View>
        </View>

        {/* Riwayat Mutasi Terbaru */}
        <View style={styles.mutationSection}>
          <Text style={styles.sectionTitle}>Riwayat Mutasi Terbaru</Text>

          {MUTATION_HISTORY.map((item, idx) => {
            const isIncome = item.type === 'in';
            const isLast = idx === MUTATION_HISTORY.length - 1;

            return (
              <View
                key={item.id}
                style={[styles.mutationRow, isLast && styles.mutationRowLast]}
              >
                <View
                  style={[
                    styles.mutationIconBox,
                    { backgroundColor: isIncome ? '#DCFCE7' : '#FEE2E2' },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={isIncome ? 'arrow-bottom-left' : 'arrow-top-right'}
                    size={20}
                    color={isIncome ? '#16A34A' : '#DC2626'}
                  />
                </View>

                <View style={styles.mutationInfoFlex}>
                  <Text style={styles.mutationTitle}>{item.title}</Text>
                  <Text style={styles.mutationSub}>
                    {item.reference} • {item.date}
                  </Text>
                </View>

                <View style={styles.mutationRight}>
                  <Text
                    style={[
                      styles.mutationAmount,
                      { color: isIncome ? '#16A34A' : '#DC2626' },
                    ]}
                  >
                    {item.amount}
                  </Text>
                  <Text style={styles.mutationStatus}>{item.status}</Text>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}