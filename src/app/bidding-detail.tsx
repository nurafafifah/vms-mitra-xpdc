import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  ImageBackground,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from '../styles/vendor/bidding-detail.styles';
import { canSubmitBidding, formatJakartaDateTime } from '../utils/bidding';

export default function BiddingDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    id?: string;
    code?: string;
    category?: string;
    origin?: string;
    destination?: string;
    cargo?: string;
    truck?: string;
    targetPrice?: string;
    deadline?: string;
    status?: string;
    pickupPoint?: string;
    dropoffPoint?: string;
    serviceType?: string;
    distanceKm?: string;
  }>();

  const category = params.category || 'Mid Mile';
  const routeLabel = `${params.origin || 'Jakarta'} → ${params.destination || 'Surabaya'}`;
  const isClosingSoon = params.status === 'Segera Ditutup';
  const canSubmitBid = canSubmitBidding(params.status);

  const handleGoToSubmit = () => {
    router.push({
      pathname: '/bidding-submit' as never,
      params: { ...params },
    } as never);
  };

  return (
    <ImageBackground
      source={require('../../assets/images/main-bg.png')}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <StatusBar style="dark" />
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <View style={styles.container}>
          <View style={styles.headerRow}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <MaterialCommunityIcons name="arrow-left" size={22} color="#0F172A" />
            </TouchableOpacity>
            <View>
              <Text style={styles.headerTitle}>Detail Lelang Bidding</Text>
              <Text style={styles.headerSub}>Informasi lengkap rute, muatan & SLA</Text>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.card}>
              <View style={styles.topBadgeRow}>
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryBadgeText}>
                    Order: {category} ({params.code || '#BD-101'})
                  </Text>
                </View>

                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: isClosingSoon ? '#FEF3C7' : '#DCFCE7' },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusBadgeText,
                      { color: isClosingSoon ? '#D97706' : '#15803D' },
                    ]}
                  >
                    {params.status || 'Aktif'}
                  </Text>
                </View>
              </View>

              <Text style={styles.routeTitle}>{routeLabel}</Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Lokasi & Rute Pengiriman</Text>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Titik Pickup / Origin</Text>
                <Text style={styles.infoValue}>
                  {params.pickupPoint || 'Pool Cakung, Jakarta Timur'}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Titik Dropoff / Tujuan</Text>
                <Text style={styles.infoValue}>
                  {params.dropoffPoint || 'Gudang Waru, Surabaya'}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Tipe Layanan</Text>
                <Text style={styles.infoValue}>{params.serviceType || 'Sewa Truk (FTL)'}</Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Estimasi Jarak</Text>
                <Text style={styles.infoValue}>{params.distanceKm || '785'} km</Text>
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Spesifikasi Muatan & Penawaran</Text>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Muatan</Text>
                <Text style={styles.infoValue}>
                  {params.cargo || 'Elektronik Konsumsi (5 Ton / 24 m³)'}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Kebutuhan Armada</Text>
                <Text style={styles.infoValue}>
                  {params.truck || 'Fuso Bak (Full Truck Load)'}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Batas Waktu Bidding</Text>
                <Text style={styles.infoValue}>
                  {formatJakartaDateTime(params.deadline) || 'Berakhir hari ini, 15:00 WIB'}
                </Text>
              </View>

              <View style={[styles.infoRow, styles.lastInfoRow]}>
                <Text style={styles.infoLabel}>Patokan Sistem XPDC</Text>
                <Text style={styles.priceHighlight}>
                  Rp {Number(params.targetPrice || 4500000).toLocaleString('id-ID')}
                </Text>
              </View>
            </View>

            {canSubmitBid && (
              <TouchableOpacity
                style={styles.primaryButton}
                activeOpacity={0.85}
                onPress={handleGoToSubmit}
              >
                <MaterialCommunityIcons name="gavel" size={18} color="#FFFFFF" />
                <Text style={styles.primaryButtonText}>Ajukan Penawaran</Text>
              </TouchableOpacity>
            )}
          </ScrollView>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}
