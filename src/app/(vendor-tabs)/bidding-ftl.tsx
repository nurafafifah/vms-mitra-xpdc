import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ImageBackground,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from '../../styles/vendor/bidding-ftl.styles';

// GANTI URL API DI SINI
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'https://api.xpdc-logistik.com/v1';

type OrderCategory = 'First Mile' | 'Mid Mile' | 'Last Mile';

interface BiddingItem {
  id: string;
  code: string;
  category: OrderCategory;
  route: string;
  origin: string;
  destination: string;
  commodity: string;
  weight: string;
  volume: string;
  truckRequired: string;
  targetPrice: string;
  targetPriceNumber: number;
  deadline: string;
  status: 'Aktif' | 'Segera Ditutup' | 'Dimenangkan';
  orderType: 'Reguler' | 'Sewa Truk';
  pickupAddress: string;
  dropoffAddress: string;
  distanceKm: string;
}

const FALLBACK_BIDDING_ITEMS: BiddingItem[] = [
  {
    id: '1',
    code: '#BD-101',
    category: 'Mid Mile',
    route: 'Jakarta → Surabaya',
    origin: 'Jakarta',
    destination: 'Surabaya',
    commodity: 'Elektronik Konsumsi (5 Ton / 24 m³)',
    weight: '5 Ton',
    volume: '24 m³',
    truckRequired: 'Fuso Bak (Full Truck Load)',
    targetPrice: 'Rp 4.500.000',
    targetPriceNumber: 4500000,
    deadline: 'Berakhir hari ini, 15:00 WIB',
    status: 'Segera Ditutup',
    orderType: 'Sewa Truk',
    pickupAddress: 'Pool Cakung, Jakarta Timur',
    dropoffAddress: 'Gudang Waru, Surabaya',
    distanceKm: '785',
  },
  {
    id: '2',
    code: '#BD-102',
    category: 'First Mile',
    route: 'Bandung → Semarang',
    origin: 'Bandung',
    destination: 'Semarang',
    commodity: 'Tekstil & Garmen (2 Ton / 8 m³)',
    weight: '2 Ton',
    volume: '8 m³',
    truckRequired: 'Truk Konsolidasi Reguler',
    targetPrice: 'Rp 2.100.000',
    targetPriceNumber: 2100000,
    deadline: 'Berakhir besok, 10:00 WIB',
    status: 'Aktif',
    orderType: 'Reguler',
    pickupAddress: 'Kawasan Industri Rancaekek, Bandung',
    dropoffAddress: 'Kaligawe Industrial Park, Semarang',
    distanceKm: '440',
  },
  {
    id: '3',
    code: '#BD-103',
    category: 'Last Mile',
    route: 'Tangerang → Bekasi',
    origin: 'Tangerang',
    destination: 'Bekasi',
    commodity: 'FMCG & Kebutuhan Harian (1,5 Ton / 6 m³)',
    weight: '1,5 Ton',
    volume: '6 m³',
    truckRequired: 'Engkel Box (CDE)',
    targetPrice: 'Rp 950.000',
    targetPriceNumber: 950000,
    deadline: 'Berakhir besok, 16:00 WIB',
    status: 'Aktif',
    orderType: 'Reguler',
    pickupAddress: 'Hub Cipondoh, Tangerang',
    dropoffAddress: 'Distribusi Center Harapan Indah, Bekasi',
    distanceKm: '52',
  },
];

export default function BiddingFtlScreen() {
  const router = useRouter();

  const [biddingList, setBiddingList] = useState<BiddingItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedTab, setSelectedTab] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    fetchBiddingDataFromApi();
  }, []);

  // ENDPOINT DAFTAR LELANG BIDDING FTL
  const fetchBiddingDataFromApi = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/vendor/bidding/ftl`, {
        method: 'GET',
        headers: {
          Authorization: 'Bearer TOKEN_AUTH_VENDOR',
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();
      if (result.success && Array.isArray(result.data) && result.data.length > 0) {
        setBiddingList(result.data);
      } else {
        setBiddingList(FALLBACK_BIDDING_ITEMS);
      }
    } catch (error) {
      console.warn('Gagal menarik data lelang bidding FTL:', error);
      setBiddingList(FALLBACK_BIDDING_ITEMS);
      Alert.alert('Koneksi Error', 'Gagal mengambil data lelang dari server pusat XPDC.');
    } finally {
      setIsLoading(false);
    }
  };

  const buildNavigationParams = (item: BiddingItem) => ({
    id: item.id,
    code: item.code,
    category: item.category,
    origin: item.origin,
    destination: item.destination,
    cargo: item.commodity,
    truck: item.truckRequired,
    targetPrice: String(item.targetPriceNumber),
    deadline: item.deadline,
    status: item.status,
    pickupPoint: item.pickupAddress,
    dropoffPoint: item.dropoffAddress,
    serviceType: item.orderType,
    distanceKm: item.distanceKm,
  });

  const handleOpenDetailPage = (item: BiddingItem) => {
    router.push({
      pathname: '/bidding-detail' as never,
      params: buildNavigationParams(item),
    } as never);
  };

  const handleOpenSubmitPage = (item: BiddingItem) => {
    router.push({
      pathname: '/bidding-submit' as never,
      params: buildNavigationParams(item),
    } as never);
  };

  const filteredBidding = biddingList.filter((item) => {
    const matchesTab = selectedTab === 'Semua' || item.status === selectedTab;
    const matchesSearch =
      item.route.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.commodity.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <ImageBackground
      source={require('../../../assets/images/bidding-bg.png')}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <StatusBar style="dark" />

      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        <View style={styles.container}>
          <View style={styles.headerContainer}>
            <Text style={styles.headerTitle}>Lelang Bidding FTL</Text>
            <Text style={styles.headerSub}>
              Ajukan penawaran harga untuk rute tersedia
            </Text>
          </View>

          <View style={styles.searchContainer}>
            <MaterialCommunityIcons name="magnify" size={20} color="#64748B" />
            <TextInput
              style={styles.searchInput}
              placeholder="Cari rute, muatan, atau kategori..."
              placeholderTextColor="#94A3B8"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            <TouchableOpacity style={styles.filterBtn}>
              <MaterialCommunityIcons name="filter-variant" size={18} color="#0284C7" />
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.tabScrollContainer}
          >
            {['Semua', 'Aktif', 'Segera Ditutup'].map((tab) => (
              <TouchableOpacity
                key={tab}
                style={[styles.tabButton, selectedTab === tab && styles.tabButtonActive]}
                onPress={() => setSelectedTab(tab)}
              >
                <Text style={[styles.tabText, selectedTab === tab && styles.tabTextActive]}>
                  {tab}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#0284C7" />
              <Text style={styles.loadingText}>Memuat data lelang dari server XPDC...</Text>
            </View>
          ) : (
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 40, paddingTop: 6 }}
            >
              {filteredBidding.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <MaterialCommunityIcons name="gavel" size={48} color="#94A3B8" />
                  <Text style={styles.emptyText}>
                    Tidak ada lelang bidding dalam kategori ini.
                  </Text>
                </View>
              ) : (
                filteredBidding.map((item) => {
                  let badgeBg = '#FEF3C7';
                  let badgeColor = '#D97706';
                  let badgeIcon = 'clock-alert-outline';
                  if (item.status === 'Aktif') {
                    badgeBg = '#DCFCE7';
                    badgeColor = '#16A34A';
                    badgeIcon = 'check-circle-outline';
                  }

                  return (
                    <View key={item.id} style={styles.biddingCard}>
                      <View style={styles.cardHeader}>
                        <Text style={styles.routeText}>{item.route}</Text>
                        <View style={[styles.statusBadge, { backgroundColor: badgeBg }]}>
                          <MaterialCommunityIcons
                            name={badgeIcon as any}
                            size={12}
                            color={badgeColor}
                          />
                          <Text style={[styles.statusBadgeText, { color: badgeColor }]}>
                            {item.status}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.cargoInfoBox}>
                        <Text style={styles.infoRowText}>
                          🧭 Kategori Order: <Text style={styles.infoBold}>{item.category}</Text>
                        </Text>
                        <Text style={styles.infoRowText}>
                          📦 Muatan: <Text style={styles.infoBold}>{item.commodity}</Text>
                        </Text>
                        <Text style={styles.infoRowText}>
                          🚛 Kebutuhan: <Text style={styles.infoBold}>{item.truckRequired}</Text>
                        </Text>
                        <Text style={styles.targetPriceText}>
                          💰 Patokan Sistem XPDC: {item.targetPrice}
                        </Text>
                      </View>

                      <Text style={styles.deadlineText}>⏳ {item.deadline}</Text>

                      <View style={styles.actionRow}>
                        <TouchableOpacity
                          style={styles.btnOutline}
                          onPress={() => handleOpenDetailPage(item)}
                        >
                          <Text style={styles.btnOutlineText}>Lihat Detail</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.btnPrimary}
                          onPress={() => handleOpenSubmitPage(item)}
                        >
                          <Text style={styles.btnPrimaryText}>Ajukan Penawaran</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })
              )}
            </ScrollView>
          )}
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}