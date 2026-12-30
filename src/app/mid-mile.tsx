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
import { styles } from '../styles/vendor/mid-mile.styles';
import { apiRequest } from '../services/mitra-api';
import { OrderListSkeleton } from '../components/skeleton-block';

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

  const [orders, setOrders] = useState<MidMileOrder[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  const [selectedTab, setSelectedTab] = useState<'Semua' | OperationalStatus>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [filterService, setFilterService] = useState('Semua');
  const [filterToll, setFilterToll] = useState('Semua');
  const [filterTruck, setFilterTruck] = useState('Semua');
  // Data order hanya berasal dari API; penawaran belum otomatis menjadi order.
  useEffect(() => {
    let active = true;
    const fetchMidMileOrders = async () => {
      try {
        const data = await apiRequest<MidMileOrder[]>('vendor/orders/mid-mile');
        if (active) setOrders(data || []);
      } catch (error) {
        if (active) setOrders([]);
        console.warn('Gagal memuat order Mid Mile dari API:', error);
      } finally {
        if (active) setIsLoadingOrders(false);
      }
    };
    void fetchMidMileOrders();
    return () => { active = false; };
  }, []);

  const handleOpenMaps = (destination: string) => {
    const query = encodeURIComponent(destination);
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
  };

  const filteredOrders = orders.filter((item) => {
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
            {isLoadingOrders ? (
              <OrderListSkeleton />
            ) : filteredOrders.length === 0 ? (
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
