import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  Alert,
  ImageBackground,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { addDealOrder, DealOrderCategory } from '../store/dealOrdersStore';
import { styles } from '../styles/vendor/bidding-submit.styles';

// GANTI URL API DI SINI
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'https://api.xpdc-logistik.com/v1';

interface DriverOption {
  id: string;
  name: string;
  nopol: string;
  truckType: string;
  phone: string;
}

const DRIVER_OPTIONS: DriverOption[] = [
  {
    id: 'drv-1',
    name: 'Budi Santoso',
    nopol: 'B 9123 XTR',
    truckType: 'Fuso Bak',
    phone: '081234567801',
  },
  {
    id: 'drv-2',
    name: 'Rizky Pratama',
    nopol: 'B 9481 KXP',
    truckType: 'Wingbox',
    phone: '081234567802',
  },
  {
    id: 'drv-3',
    name: 'Ahmad Fauzi',
    nopol: 'D 8721 VXP',
    truckType: 'CDD Long Box',
    phone: '081234567803',
  },
];

function normalizeCategory(rawCategory?: string): DealOrderCategory {
  const lower = (rawCategory || '').toLowerCase();
  if (lower.includes('first')) return 'First Mile';
  if (lower.includes('last')) return 'Last Mile';
  return 'Mid Mile';
}

function getOrderTargetRoute(category: DealOrderCategory): string {
  if (category === 'First Mile') return '/first-mile';
  if (category === 'Last Mile') return '/last-mile';
  return '/mid-mile';
}

export default function BiddingSubmitScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    code?: string;
    category?: string;
    origin?: string;
    destination?: string;
    cargo?: string;
    truck?: string;
    targetPrice?: string;
    pickupPoint?: string;
    dropoffPoint?: string;
  }>();

  const category = normalizeCategory(params.category);
  const origin = params.origin || 'Jakarta';
  const destination = params.destination || 'Surabaya';
  const routeLabel = `${origin} → ${destination}`;
  const targetPriceNum = Number(params.targetPrice || 4500000);

  const [bidAmount, setBidAmount] = useState('');
  const [selectedDriverId, setSelectedDriverId] = useState<string>(DRIVER_OPTIONS[0].id);
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const numericBid = Number(bidAmount.replace(/\D/g, ''));
  const selectedDriver =
    DRIVER_OPTIONS.find((d) => d.id === selectedDriverId) || DRIVER_OPTIONS[0];

  // ENDPOINT SUBMIT PENAWARAN BIDDING & ASSIGN DRIVER
  const handleSubmitOffer = async () => {
    if (!numericBid || numericBid <= 0) {
      Alert.alert('Nominal Belum Valid', 'Silakan masukkan nominal penawaran harga yang valid.');
      return;
    }

    setIsSubmitting(true);
    const orderCode = params.code || '#BD-101';
    const pickupPoint = params.pickupPoint || 'Pool Cakung, Jakarta Timur';
    const dropoffPoint = params.dropoffPoint || 'Gudang Waru, Surabaya';
    const cargo = params.cargo || 'Elektronik Konsumsi (5 Ton / 24 m³)';
    const truck = params.truck || selectedDriver.truckType;
    const trimmedNote = note.trim() || undefined;
    const targetOrderRoute = getOrderTargetRoute(category);

    try {
      await fetch(`${API_URL}/vendor/bidding/submit`, {
        method: 'POST',
        headers: {
          Authorization: 'Bearer TOKEN_AUTH_VENDOR',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: orderCode,
          category,
          route: routeLabel,
          origin,
          destination,
          pickupPoint,
          dropoffPoint,
          cargo,
          truck,
          bidPrice: numericBid,
          driverId: selectedDriver.id,
          driverName: selectedDriver.name,
          driverNopol: selectedDriver.nopol,
          driverPhone: selectedDriver.phone,
          note: trimmedNote,
        }),
      });
    } catch (error) {
      console.warn('Gagal mengirim penawaran ke API, menyimpan ke state lokal:', error);
    } finally {
      setIsSubmitting(false);
    }

    addDealOrder({
      code: orderCode,
      category,
      route: routeLabel,
      origin,
      destination,
      pickupPoint,
      dropoffPoint,
      cargo,
      truck,
      bidPrice: numericBid,
      driverName: selectedDriver.name,
      driverNopol: selectedDriver.nopol,
      driverPhone: selectedDriver.phone,
      note: trimmedNote,
    });

    Alert.alert(
      'Penawaran Deal & Ditugaskan',
      `Order ${orderCode} (${category}) senilai Rp ${numericBid.toLocaleString(
        'id-ID'
      )} di-assign ke Driver ${selectedDriver.name} (${selectedDriver.nopol}).`,
      [
        {
          text: `Lihat di Order ${category}`,
          onPress: () => {
            router.replace({
              pathname: targetOrderRoute as never,
              params: {
                assignedOrderCode: orderCode,
                assignedDriver: selectedDriver.name,
                assignedNopol: selectedDriver.nopol,
                bidPrice: String(numericBid),
              },
            } as never);
          },
        },
      ]
    );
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
              <Text style={styles.headerTitle}>Ajukan Penawaran</Text>
              <Text style={styles.headerSub}>Input harga & tugaskan driver ke order {category}</Text>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.card}>
              <Text style={styles.routeTitle}>
                {routeLabel} • {category}
              </Text>
              <Text style={styles.metaText}>
                Muatan: {params.cargo || 'Elektronik Konsumsi (5 Ton / 24 m³)'}
              </Text>
              <Text style={styles.metaText}>
                Kebutuhan: {params.truck || 'Fuso Bak (Full Truck Load)'}
              </Text>
              <Text style={styles.targetPriceText}>
                Patokan Sistem XPDC: Rp {targetPriceNum.toLocaleString('id-ID')}
              </Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.fieldLabel}>Nominal Penawaran Anda (Rp)</Text>
              <TextInput
                style={styles.inputBox}
                keyboardType="numeric"
                placeholder="Contoh: 4400000"
                placeholderTextColor="#94A3B8"
                value={bidAmount}
                onChangeText={(text) => setBidAmount(text.replace(/\D/g, ''))}
              />
              {numericBid > 0 && (
                <Text style={styles.formattedPriceHint}>
                  Penawaran: Rp {numericBid.toLocaleString('id-ID')}
                </Text>
              )}
            </View>

            <View style={styles.card}>
              <Text style={styles.fieldLabel}>Assign ke Driver (Jika Deal)</Text>
              {DRIVER_OPTIONS.map((driver) => {
                const isSelected = driver.id === selectedDriver.id;
                return (
                  <TouchableOpacity
                    key={driver.id}
                    style={[styles.driverCard, isSelected && styles.driverCardSelected]}
                    activeOpacity={0.85}
                    onPress={() => setSelectedDriverId(driver.id)}
                  >
                    <View>
                      <Text style={styles.driverName}>{driver.name}</Text>
                      <Text style={styles.driverSub}>
                        {driver.truckType} • Plat: {driver.nopol} • {driver.phone}
                      </Text>
                    </View>
                    <MaterialCommunityIcons
                      name={isSelected ? 'radiobox-marked' : 'radiobox-blank'}
                      size={22}
                      color={isSelected ? '#0284C7' : '#94A3B8'}
                    />
                  </TouchableOpacity>
                );
              })}

              <Text style={[styles.fieldLabel, styles.noteLabel]}>
                Catatan Penawaran (Opsional)
              </Text>
              <TextInput
                style={styles.inputBox}
                placeholder="Contoh: Siap muat pagi sesuai SLA"
                placeholderTextColor="#94A3B8"
                value={note}
                onChangeText={setNote}
              />
            </View>

            <TouchableOpacity
              style={styles.submitButton}
              activeOpacity={0.85}
              disabled={isSubmitting}
              onPress={handleSubmitOffer}
            >
              <MaterialCommunityIcons name="send-check" size={18} color="#FFFFFF" />
              <Text style={styles.submitButtonText}>
                {isSubmitting
                  ? 'Mengirim Penawaran...'
                  : `Kirim Penawaran & Masuk ke Order ${category}`}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}