import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  ImageBackground,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from '../../styles/vendor/bidding-ftl.styles';
import { apiRequest } from '../../services/mitra-api';
import { SkeletonBlock } from '../../components/skeleton-block';
import { useAppAlert } from '../../components/app-alert-provider';
import { canSubmitBidding, formatJakartaDateTime } from '../../utils/bidding';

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
  deadline?: string;
  deadlineAt?: string;
  deadline_at?: string;
  status: string;
  orderType: 'Reguler' | 'Sewa Truk';
  pickupAddress: string;
  dropoffAddress: string;
  distanceKm: string;
}

export default function BiddingFtlScreen() {
  const router = useRouter();
  const showAlert = useAppAlert();

  const [biddingList, setBiddingList] = useState<BiddingItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedTab, setSelectedTab] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    let active = true;
    const fetchBiddingData = async () => {
      try {
        const items = await apiRequest<BiddingItem[]>('vendor/bidding/ftl');
        if (active) setBiddingList(items || []);
      } catch (error) {
        if (active) {
          setBiddingList([]);
          showAlert('Gagal memuat bidding', error instanceof Error ? error.message : 'Coba lagi nanti.');
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void fetchBiddingData();
    return () => { active = false; };
  }, [showAlert]);

  const buildNavigationParams = (item: BiddingItem) => ({
    id: item.id,
    code: item.code,
    category: item.category,
    origin: item.origin,
    destination: item.destination,
    cargo: item.commodity,
    truck: item.truckRequired,
    targetPrice: String(item.targetPriceNumber),
    deadline: formatJakartaDateTime(item.deadlineAt || item.deadline_at || item.deadline),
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
            {['Semua', 'Aktif', 'Segera Ditutup', 'Dimenangkan', 'Ditutup'].map((tab) => (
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
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 40, paddingTop: 6, gap: 14 }}
            >
              {[0, 1, 2].map((item) => (
                <View key={item} style={styles.biddingCard}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
                    <SkeletonBlock style={{ width: '58%', height: 18 }} />
                    <SkeletonBlock style={{ width: 92, height: 24, borderRadius: 12 }} />
                  </View>
                  <View style={{ gap: 10, marginTop: 16, padding: 12, backgroundColor: '#F8FAFC', borderRadius: 12 }}>
                    <SkeletonBlock style={{ width: '74%', height: 14 }} />
                    <SkeletonBlock style={{ width: '62%', height: 14 }} />
                    <SkeletonBlock style={{ width: '68%', height: 14 }} />
                    <SkeletonBlock style={{ width: '48%', height: 16, marginTop: 4 }} />
                  </View>
                  <SkeletonBlock style={{ width: '42%', height: 14, marginTop: 14 }} />
                  <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
                    <SkeletonBlock style={{ flex: 1, height: 42, borderRadius: 10 }} />
                    <SkeletonBlock style={{ flex: 1, height: 42, borderRadius: 10 }} />
                  </View>
                </View>
              ))}
            </ScrollView>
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
                  const canSubmitBid = canSubmitBidding(item.status);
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

                      <Text style={styles.deadlineText}>
                        ⏳ {formatJakartaDateTime(item.deadlineAt || item.deadline_at || item.deadline)}
                      </Text>

                      <View style={styles.actionRow}>
                        <TouchableOpacity
                          style={[styles.btnOutline, !canSubmitBid && styles.btnOutlineFullWidth]}
                          onPress={() => handleOpenDetailPage(item)}
                        >
                          <Text style={styles.btnOutlineText}>Lihat Detail</Text>
                        </TouchableOpacity>

                        {canSubmitBid && (
                          <TouchableOpacity
                            style={styles.btnPrimary}
                            onPress={() => handleOpenSubmitPage(item)}
                          >
                            <Text style={styles.btnPrimaryText}>Ajukan Penawaran</Text>
                          </TouchableOpacity>
                        )}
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
