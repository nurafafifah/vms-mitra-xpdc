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
import { styles } from '../styles/vendor/first-mile.styles';
import { apiRequest } from '../services/mitra-api';
import { OrderListSkeleton } from '../components/skeleton-block';

type OperationalStatus =
  | 'Menunggu Konfirmasi'
  | 'Diproses'
  | 'Sedang Dalam Perjalanan'
  | 'Diterima'
  | 'Dibatalkan';

interface PickupStop {
  id: string;
  resiNumber: string;
  customerName: string;
  address: string;
  phone: string;
  itemsSummary: string;
  note?: string;
  done: boolean;
}

interface FirstMileBatchOrder {
  id: string;
  trackingNumber: string;
  dateLabel: string;
  driverName: string;
  nopol: string;
  status: OperationalStatus;
  serviceType: 'Direct FTL' | 'Multidrop FTL';
  areaZone: string;
  fleetType: string;
  pickups: PickupStop[];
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

export default function FirstMileScreen() {
  const router = useRouter();

  const [orders, setOrders] = useState<FirstMileBatchOrder[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  const [expandedOrderIds, setExpandedOrderIds] = useState<Record<string, boolean>>({});
  const [selectedTab, setSelectedTab] = useState<'Semua' | OperationalStatus>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [filterService, setFilterService] = useState('Semua');
  const [filterArea, setFilterArea] = useState('Semua');
  const [filterFleet, setFilterFleet] = useState('Semua');
  // Data order hanya berasal dari API; penawaran belum otomatis menjadi order.
  useEffect(() => {
    let active = true;
    const fetchFirstMileOrders = async () => {
      try {
        const data = await apiRequest<FirstMileBatchOrder[]>('vendor/orders/first-mile');
        if (active) setOrders(data || []);
      } catch (error) {
        if (active) setOrders([]);
        console.warn('Gagal memuat order First Mile dari API:', error);
      } finally {
        if (active) setIsLoadingOrders(false);
      }
    };
    void fetchFirstMileOrders();
    return () => { active = false; };
  }, []);

  const toggleExpandOrder = (orderId: string) => {
    setExpandedOrderIds((prev) => ({
      ...prev,
      [orderId]: !prev[orderId],
    }));
  };

  const handleOpenMaps = (address: string) => {
    const query = encodeURIComponent(address);
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
  };

  const handleOpenWhatsApp = (phone: string, customerName: string, resiNumber: string) => {
    const cleanPhone = phone.replace(/[^0-9]/g, '').replace(/^0/, '62');
    const message = encodeURIComponent(
      `Halo ${customerName}, konfirmasi penjemputan First Mile untuk resi ${resiNumber} dari XPDC.`
    );
    Linking.openURL(`https://wa.me/${cleanPhone}?text=${message}`);
  };

  const filteredOrders = orders.filter((order) => {
    const matchesTab = selectedTab === 'Semua' || order.status === selectedTab;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      order.trackingNumber.toLowerCase().includes(q) ||
      order.driverName.toLowerCase().includes(q) ||
      order.nopol.toLowerCase().includes(q) ||
      order.areaZone.toLowerCase().includes(q) ||
      order.fleetType.toLowerCase().includes(q) ||
      order.serviceType.toLowerCase().includes(q) ||
      order.pickups.some(
        (p) =>
          p.customerName.toLowerCase().includes(q) ||
          p.resiNumber.toLowerCase().includes(q) ||
          p.address.toLowerCase().includes(q)
      );
    const matchesService = filterService === 'Semua' || order.serviceType === filterService;
    const matchesArea = filterArea === 'Semua' || order.areaZone === filterArea;
    const matchesFleet = filterFleet === 'Semua' || order.fleetType === filterFleet;
    return matchesTab && matchesSearch && matchesService && matchesArea && matchesFleet;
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
                <Text style={styles.headerTitle}>First Mile (Pickup)</Text>
                <Text style={styles.headerSub}>Penjemputan barang dari shipper & origin</Text>
              </View>
            </View>
          </View>

          <View style={styles.searchFilterRow}>
            <View style={styles.searchBox}>
              <MaterialCommunityIcons name="magnify" size={20} color="#64748B" />
              <TextInput
                style={styles.searchInput}
                placeholder="Cari batch, driver, resi, atau alamat..."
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
                <Text style={styles.filterGroupLabel}>Area Pickup: {filterArea}</Text>
                <View style={styles.filterChipRow}>
                  {['Semua', 'Jabodetabek', 'Bandung Raya'].map((opt) => (
                    <TouchableOpacity
                      key={opt}
                      style={[styles.filterChip, filterArea === opt && styles.filterChipActive]}
                      onPress={() => setFilterArea(opt)}
                    >
                      <Text
                        style={[
                          styles.filterChipText,
                          filterArea === opt && styles.filterChipTextActive,
                        ]}
                      >
                        {opt}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View>
                <Text style={styles.filterGroupLabel}>Armada Pickup: {filterFleet}</Text>
                <View style={styles.filterChipRow}>
                  {['Semua', 'CDD Box', 'Blind Van'].map((opt) => (
                    <TouchableOpacity
                      key={opt}
                      style={[styles.filterChip, filterFleet === opt && styles.filterChipActive]}
                      onPress={() => setFilterFleet(opt)}
                    >
                      <Text
                        style={[
                          styles.filterChipText,
                          filterFleet === opt && styles.filterChipTextActive,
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
                <Text style={styles.emptyText}>Tidak ada order First Mile yang cocok.</Text>
              </View>
            ) : (
              filteredOrders.map((order) => {
                const isExpanded = !!expandedOrderIds[order.id];
                const badgeStyle = getStatusBadgeStyle(order.status);
                const totalStops = order.pickups.length;
                const doneStops = order.pickups.filter((p) => p.done).length;
                const pendingStops = totalStops - doneStops;

                return (
                  <View key={order.id} style={styles.orderCard}>
                    <View style={styles.cardTopRow}>
                      <View style={styles.headerLeft}>
                        <Text style={styles.trackingNumberText}>{order.trackingNumber}</Text>
                        <View style={styles.resiBadge}>
                          <Text style={styles.resiText}>{order.serviceType}</Text>
                        </View>
                      </View>
                      <View style={[styles.statusPill, { backgroundColor: badgeStyle.bg }]}>
                        <Text style={[styles.statusPillText, { color: badgeStyle.text }]}>
                          {order.status}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.dateRow}>
                      <MaterialCommunityIcons name="account-tie" size={14} color="#64748B" />
                      <Text style={styles.dateText}>
                        Driver: {order.driverName} • {order.nopol} • {order.fleetType}
                      </Text>
                    </View>

                    <View style={styles.dateRow}>
                      <MaterialCommunityIcons name="calendar-clock" size={14} color="#64748B" />
                      <Text style={styles.dateText}>{order.dateLabel}</Text>
                    </View>

                    <View style={styles.summaryStatsRow}>
                      <View style={styles.statBox}>
                        <Text style={styles.statValue}>{totalStops}</Text>
                        <Text style={styles.statLabel}>Total Titik</Text>
                      </View>
                      <View style={styles.statBox}>
                        <Text style={styles.statDoneValue}>{doneStops}</Text>
                        <Text style={styles.statLabel}>Selesai Pickup</Text>
                      </View>
                      <View style={styles.statBox}>
                        <Text style={styles.statPendingValue}>{pendingStops}</Text>
                        <Text style={styles.statLabel}>Belum Pickup</Text>
                      </View>
                    </View>

                    <TouchableOpacity
                      style={styles.toggleDetailBtn}
                      onPress={() => toggleExpandOrder(order.id)}
                    >
                      <Text style={styles.toggleDetailText}>
                        {isExpanded ? 'Sembunyikan Detail Titik Pickup' : 'Lihat Detail Titik Pickup'}
                      </Text>
                      <MaterialCommunityIcons
                        name={isExpanded ? 'chevron-up' : 'chevron-down'}
                        size={20}
                        color="#0F172A"
                      />
                    </TouchableOpacity>

                    {isExpanded && (
                      <View style={styles.pickupListContainer}>
                        {order.pickups.map((pickup) => (
                          <View key={pickup.id} style={styles.pickupItemCard}>
                            <View style={styles.pickupItemHeader}>
                              <View style={styles.resiBadge}>
                                <Text style={styles.resiText}>{pickup.resiNumber}</Text>
                              </View>
                              <View
                                style={[
                                  styles.doneMiniBadge,
                                  { backgroundColor: pickup.done ? '#DCFCE7' : '#FEF3C7' },
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.doneMiniText,
                                    { color: pickup.done ? '#15803D' : '#D97706' },
                                  ]}
                                >
                                  {pickup.done ? 'Selesai' : 'Menunggu'}
                                </Text>
                              </View>
                            </View>

                            <Text style={styles.customerName}>{pickup.customerName}</Text>
                            <Text style={styles.pickupMetaText}>{pickup.address}</Text>
                            <Text style={styles.pickupMetaText}>{pickup.itemsSummary}</Text>

                            {pickup.note && (
                              <View style={styles.noteBox}>
                                <Text style={styles.noteText}>Catatan: {pickup.note}</Text>
                              </View>
                            )}

                            <View style={styles.pickupActionRow}>
                              <TouchableOpacity
                                style={styles.mapsBtn}
                                onPress={() => handleOpenMaps(pickup.address)}
                              >
                                <MaterialCommunityIcons name="map-marker" size={16} color="#FFFFFF" />
                                <Text style={styles.actionBtnText}>Maps</Text>
                              </TouchableOpacity>

                              <TouchableOpacity
                                style={styles.waBtn}
                                onPress={() =>
                                  handleOpenWhatsApp(
                                    pickup.phone,
                                    pickup.customerName,
                                    pickup.resiNumber
                                  )
                                }
                              >
                                <MaterialCommunityIcons name="whatsapp" size={16} color="#FFFFFF" />
                                <Text style={styles.actionBtnText}>WhatsApp</Text>
                              </TouchableOpacity>
                            </View>
                          </View>
                        ))}
                      </View>
                    )}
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
