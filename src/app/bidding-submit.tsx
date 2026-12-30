import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  ImageBackground,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DealOrderCategory } from '../store/dealOrdersStore';
import { apiRequest } from '../services/mitra-api';
import { styles } from '../styles/vendor/bidding-submit.styles';
import { useAppAlert } from '../components/app-alert-provider';

function normalizeCategory(rawCategory?: string): DealOrderCategory {
  const lower = (rawCategory || '').toLowerCase();
  if (lower.includes('first')) return 'First Mile';
  if (lower.includes('last')) return 'Last Mile';
  return 'Mid Mile';
}


export default function BiddingSubmitScreen() {
  const router = useRouter();
  const showAlert = useAppAlert();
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
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const numericBid = Number(bidAmount.replace(/\D/g, ''));

  const handleSubmitOffer = async () => {
    if (!numericBid || numericBid <= 0) {
      showAlert('Nominal Belum Valid', 'Masukkan nominal penawaran yang valid.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await apiRequest<{ status: string }>('vendor/bidding/submit', {
        method: 'POST',
        body: JSON.stringify({
          code: params.code,
          bidPrice: numericBid,
          note: note.trim() || undefined,
        }),
      });
      showAlert(
        'Penawaran Terkirim',
        'Penawaran sudah tercatat dan menunggu keputusan XPDC. Penawaran ini belum menjadi order dan belum menugaskan driver.',
        [{ text: 'Kembali ke bidding', onPress: () => router.back() }]
      );
      return result;
    } catch (error) {
      showAlert('Penawaran gagal dikirim', error instanceof Error ? error.message : 'Coba lagi nanti.');
    } finally {
      setIsSubmitting(false);
    }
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
              <Text style={styles.fieldLabel}>Penugasan Driver</Text>
              <Text style={styles.metaText}>Driver baru dapat dipilih setelah penawaran disetujui dan deal dibuat.</Text>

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
                  : `Kirim Penawaran`}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}