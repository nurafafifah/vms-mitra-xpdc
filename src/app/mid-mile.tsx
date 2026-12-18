import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  ImageBackground,
  Linking,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  DealOrderItem,
  getDealOrdersByCategory,
  subscribeDealOrders,
} from '../store/dealOrdersStore';
import { styles } from '../styles/vendor/mid-mile.styles';

// GANTI URL API DI SINI
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'https://api.xpdc-logistik.com/v1';

type OperationalStatus =
  | 'Menunggu Konfirmasi'
  | 'Diproses'
  | 'Sedang Dalam Perjalanan'
  | 'Diterima'
  | 'Dibatalkan';

interface MidMileOrder {
  id: string;
  orderNumber: string;
  route: string;
  origin: string;
  destination: string;
  status: OperationalStatus;
  serviceType: 'Direct FTL' | 'Multidrop FTL';
  tollStatus: string;
  truckType: string;
  driverName: string;
  nopol: string;
  sla: string;
}

const STATUS_TABS: Array<'Semua' | OperationalStatus> = [
  'Semua',
  'Menunggu Konfirmasi',
  'Diproses',
  'Sedang Dalam Perjalanan',
  'Diterima',
  'Dibatalkan',
];

const INITIAL_MID_MILE_ORDERS: MidMileOrder[] = [
  {
    id: 'mm-1',
    orderNumber: 'MM-2026-081',
    route: 'Jakarta → Surabaya',
    origin: 'Pool Cakung, Jakarta Timur',
    destination: 'Gudang Waru, Surabaya',
    status: 'Sedang Dalam Perjalanan',
    serviceType: 'Direct FTL',
    tollStatus: 'Tol Trans Jawa Aktif',
    truckType: 'Fuso Bak',
    driverName: 'Budi Santoso',
    nopol: 'B 9123 XTR',
    sla: 'Estimasi tiba 18:00 WIB',
  },
  {
    id: 'mm-2',
    orderNumber: 'MM-2026-082',
    route: 'Bandung → Semarang',
    origin: 'Rancaekek, Bandung',
    destination: 'Kaligawe, Semarang',
    status: 'Menunggu Konfirmasi',
    serviceType: 'Multidrop FTL',
    tollStatus: 'Tol Cisumdawu - Semarang',
    truckType: 'Wingbox',
    driverName: 'Rizky Pratama',
    nopol: 'B 9481 KXP',
    sla: 'Jadwal berangkat besok 07:00 WIB',
  },
];

function getStatusBadgeStyle(status: OperationalStatus) {
  switch (status) {
    case 'Sedang Dalam Perjalanan':
      return { bg: '#FEF3C7', text: '#D97706' };
    case 'Diterima':
      return { bg: '#DCFCE7', text: '#15803D' };
    case 'Dibatalkan':
      return { bg: '#FEE2E2', text: '#DC2626' };
    case 'Diproses':
      return { bg: '#EDE9FE', text: '#6D28D9' };
    case 'Menunggu Konfirmasi':
    default:
      return { bg: '#E0F2FE', text: '#0284C7' };
  }
}

export default function MidMileScreen() {
  const router = useRouter();

  const [dealOrders, setDealOrders] = useState<DealOrderItem[]>(() =>
    getDealOrdersByCategory('Mid Mile')
  );
  const [orders, setOrders] = useState<MidMileOrder[]>(INITIAL_MID_MILE_ORDERS);
  const [selectedTab, setSelectedTab] = useState<'Semua' | OperationalStatus>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [filterService, setFilterService] = useState('Semua');
  const [filterToll, setFilterToll] = useState('Semua');
  const [filterTruck, setFilterTruck] = useState('Semua');

  useEffect(() => {
    setDealOrders(getDealOrdersByCategory('Mid Mile'));
    return subscribeDealOrders(() => {
      setDealOrders(getDealOrdersByCategory('Mid Mile'));
    });
  }, []);

  // ENDPOINT ORDER MID MILE
  useEffect(() => {
    const fetchMidMileOrders = async () => {
      try {
        const response = await fetch(`${API_URL}/vendor/orders/mid-mile`, {
          method: 'GET',
          headers: {
            Authorization: 'Bearer TOKEN_AUTH_VENDOR',
            'Content-Type': 'application/json',
          },
        });

        const result = await response.json();
        if (result.success && Array.isArray(result.data) && result.data.length > 0) {
          setOrders(result.data);
        }
      } catch (error) {
        console.log('Gagal memuat order Mid Mile dari API:', error);
      }
    };

    fetchMidMileOrders();
  }, []);

  const handleOpenMaps = (destination: string) => {
    const query = encodeURIComponent(destination);
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
  };

  const mapDealToOperational = (item: DealOrderItem, index: number): MidMileOrder => {
    const derivedStatus: OperationalStatus =
      item.driverName && item.driverNopol
        ? index % 2 === 0
          ? 'Diproses'
          : 'Sedang Dalam Perjalanan'
        : 'Menunggu Konfirmasi';

    const resolvedServiceType: 'Direct FTL' | 'Multidrop FTL' =
      item.cargo.toLowerCase().includes('multi') || item.route.includes(',')
        ? 'Multidrop FTL'
        : 'Direct FTL';

    return {
      id: item.id,
      orderNumber: item.code,
      route: item.route,
      origin: item.pickupPoint,
      destination: item.dropoffPoint,
      status: derivedStatus,
      serviceType: resolvedServiceType,
      tollStatus: 'Tol Trans Jawa Aktif',
      truckType: item.truck,
      driverName: item.driverName || 'Menunggu Driver',
      nopol: item.driverNopol || '-',
      sla: `Harga Deal Rp ${item.bidPrice.toLocaleString('id-ID')}`,
    };
  };

  const mappedDealOrders = dealOrders.map((item, idx) => mapDealToOperational(item, idx));
  const combinedOrders: MidMileOrder[] = [...mappedDealOrders, ...orders];

  const filteredOrders = combinedOrders.filter((item) => {
    const matchesTab = selectedTab === 'Semua' || item.status === selectedTab;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      item.orderNumber.toLowerCase().includes(q) ||
      item.route.toLowerCase().includes(q) ||
      item.driverName.toLowerCase().includes(q) ||
      item.truckType.toLowerCase().includes(q) ||
      item.serviceType.toLowerCase().includes(q);
    const matchesService = filterService === 'Semua' || item.serviceType === filterService;
    const matchesToll = filterToll === 'Semua' || item.tollStatus === filterToll;
    const matchesTruck = filterTruck === 'Semua' || item.truckType === filterTruck;
    return matchesTab && matchesSearch && matchesService && matchesToll && matchesTruck;
  });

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
            <View style={styles.headerLeft}>
              <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                <MaterialCommunityIcons name="arrow-left" size={22} color="#0F172A" />
              </TouchableOpacity>
              <View>
                <Text style={styles.headerTitle}>Mid Mile (Lintas)</Text>
                <Text style={styles.headerSub}>Monitoring pengiriman FTL antar kota</Text>
              </View>
            </View>
          </View>

          <View style={styles.searchFilterRow}>
            <View style={styles.searchBox}>
              <MaterialCommunityIcons name="magnify" size={20} color="#64748B" />
              <TextInput
                style={styles.searchInput}
                placeholder="Cari order, rute, driver, atau truk..."
                placeholderTextColor="#94A3B8"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>
            <TouchableOpacity
              style={[styles.filterButton, showFilterPanel && styles.filterButtonActive]}
              onPress={() => setShowFilterPanel((prev) => !prev)}
            >
              <MaterialCommunityIcons
                name="filter-variant"
                size={18}
                color={showFilterPanel ? '#FFFFFF' : '#334155'}
              />
              <Text
                style={[styles.filterButtonText, showFilterPanel && styles.filterButtonTextActive]}
              >
                Filter
              </Text>
            </TouchableOpacity>
          </View>

          {showFilterPanel && (
            <View style={styles.filterPanel}>
              <View>
                <Text style={styles.filterGroupLabel}>Jenis Layanan: {filterService}</Text>
                <View style={styles.filterChipRow}>
                  {['Semua', 'Direct FTL', 'Multidrop FTL'].map((opt) => (
                    <TouchableOpacity
                      key={opt}
                      style={[styles.filterChip, filterService === opt && styles.filterChipActive]}
                      onPress={() => setFilterService(opt)}
                    >
                      <Text
                        style={[
                          styles.filterChipText,
                          filterService === opt && styles.filterChipTextActive,
                        ]}
                      >
                        {opt}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View>
                <Text style={styles.filterGroupLabel}>Armada Truk: {filterTruck}</Text>
                <View style={styles.filterChipRow}>
                  {['Semua', 'Fuso Bak', 'Wingbox'].map((opt) => (
                    <TouchableOpacity
                      key={opt}
                      style={[styles.filterChip, filterTruck === opt && styles.filterChipActive]}
                      onPress={() => setFilterTruck(opt)}
                    >
                      <Text
                        style={[
                          styles.filterChipText,
                          filterTruck === opt && styles.filterChipTextActive,
                        ]}
                      >
                        {opt}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View>
                <Text style={styles.filterGroupLabel}>Jalur Tol: {filterToll}</Text>
                <View style={styles.filterChipRow}>
                  {['Semua', 'Tol Trans Jawa Aktif', 'Tol Cisumdawu - Semarang'].map((opt) => (
                    <TouchableOpacity
                      key={opt}
                      style={[styles.filterChip, filterToll === opt && styles.filterChipActive]}
                      onPress={() => setFilterToll(opt)}
                    >
                      <Text
                        style={[
                          styles.filterChipText,
                          filterToll === opt && styles.filterChipTextActive,
                        ]}
                      >
                        {opt}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          )}

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.statusToolbarScroll}
            contentContainerStyle={styles.statusToolbarContent}
          >
            {STATUS_TABS.map((tab) => (
              <TouchableOpacity
                key={tab}
                style={[styles.statusTab, selectedTab === tab && styles.statusTabActive]}
                onPress={() => setSelectedTab(tab)}
              >
                <Text style={[styles.statusTabText, selectedTab === tab && styles.statusTabTextActive]}>
                  {tab}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            {filteredOrders.length === 0 ? (
              <View style={styles.emptyContainer}>
                <MaterialCommunityIcons name="truck-outline" size={44} color="#94A3B8" />
                <Text style={styles.emptyText}>Tidak ada order Mid Mile yang cocok.</Text>
              </View>
            ) : (
              filteredOrders.map((order) => {
                const badgeStyle = getStatusBadgeStyle(order.status);

                return (
                  <View key={order.id} style={styles.orderCard}>
                    <View style={styles.cardTopRow}>
                      <View style={styles.headerLeft}>
                        <Text style={styles.orderCodeText}>{order.orderNumber}</Text>
                        <View style={styles.ftlBadge}>
                          <Text style={styles.ftlBadgeText}>{order.serviceType}</Text>
                        </View>
                      </View>
                      <View style={[styles.statusPill, { backgroundColor: badgeStyle.bg }]}>
                        <Text style={[styles.statusPillText, { color: badgeStyle.text }]}>
                          {order.status}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.driverBanner}>
                      <Text style={styles.driverInfoText}>Driver: {order.driverName}</Text>
                      <Text style={styles.nopolText}>{order.nopol}</Text>
                    </View>

                    <View style={styles.routeSection}>
                      <View style={styles.routePointRow}>
                        <Text style={styles.routeLabel}>Origin</Text>
                        <Text style={styles.routeValue}>{order.origin}</Text>
                      </View>
                      <View style={styles.routePointRow}>
                        <Text style={styles.routeLabel}>Destination</Text>
                        <Text style={styles.routeValue}>{order.destination}</Text>
                      </View>
                    </View>

                    <View style={styles.detailGrid}>
                      <View style={styles.detailRow}>
                        <Text style={styles.detailKey}>Rute</Text>
                        <Text style={styles.detailVal}>{order.route}</Text>
                      </View>
                      <View style={styles.detailRow}>
                        <Text style={styles.detailKey}>Armada</Text>
                        <Text style={styles.detailVal}>{order.truckType}</Text>
                      </View>
                      <View style={styles.detailRow}>
                        <Text style={styles.detailKey}>Jalur Tol</Text>
                        <Text style={styles.detailVal}>{order.tollStatus}</Text>
                      </View>
                      <View style={styles.detailRow}>
                        <Text style={styles.detailKey}>Info / SLA</Text>
                        <Text style={styles.slaText}>{order.sla}</Text>
                      </View>
                    </View>

                    <TouchableOpacity
                      style={styles.gpsButton}
                      onPress={() => handleOpenMaps(order.destination)}
                    >
                      <MaterialCommunityIcons name="google-maps" size={18} color="#FFFFFF" />
                      <Text style={styles.gpsButtonText}>Navigasi Google Maps</Text>
                    </TouchableOpacity>
                  </View>
                );
              })
            )}
          </ScrollView>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}