import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  Alert,
  Dimensions,
  ImageBackground,
  Linking,
  Modal,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  Vibration,
  View,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { styles } from '../../styles/vendor/index.styles';

// GANTI URL API DI SINI
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'https://api.xpdc-logistik.com/v1';

const screenWidth = Dimensions.get('window').width;

const soundList = [
  'Bel Nyaring (XPDC Default)',
  'Suara Klakson Truk',
  'Chime Lembut',
  'Getar Saja (Silent)',
];

export default function VendorDashboard() {
  const router = useRouter();

  let vendorName = 'PT Maju Jaya Logistik';
  try {
    const saved = localStorage?.getItem('vendorName');
    if (saved) vendorName = saved;
  } catch {}

  const [statsData, setStatsData] = useState({
    orderAktif: 0,
    kontrakFTL: 0,
    saldo: 'Rp 0',
    transporter: 24,
  });

  const [notifModalVisible, setNotifModalVisible] = useState(false);
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [modalView, setModalView] = useState<
    'main' | 'notif-settings' | 'sound-picker' | 'security-settings' | 'legal-settings'
  >('main');
  const [activityModalVisible, setActivityModalVisible] = useState(false);

  const [selectedSound, setSelectedSound] = useState('Suara Klakson Truk');
  const [pushOrderFtl, setPushOrderFtl] = useState(true);
  const [pushOrderReguler, setPushOrderReguler] = useState(true);
  const [pushSaldo, setPushSaldo] = useState(true);

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [legalDocs, setLegalDocs] = useState({
    nibNumber: '9120001234567',
    nibStatus: 'Valid',
    npwpNumber: '01.234.567.8-901.000',
    npwpStatus: 'Valid',
    bankName: 'BCA',
    bankAccount: '1234567890',
    bankStatus: 'Aktif',
  });
  const [isLoadingLegal, setIsLoadingLegal] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setStatsData({ orderAktif: 12, kontrakFTL: 4, saldo: 'Rp 4.5M', transporter: 24 });
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  // ENDPOINT DOKUMEN LEGALITAS VENDOR
  useEffect(() => {
    const fetchLegalDocsFromApi = async () => {
      setIsLoadingLegal(true);
      try {
        const response = await fetch(`${API_URL}/vendor/legal-documents`, {
          method: 'GET',
          headers: {
            Authorization: 'Bearer TOKEN_AUTH_VENDOR',
            'Content-Type': 'application/json',
          },
        });

        const result = await response.json();

        if (result.success && result.data) {
          setLegalDocs({
            nibNumber: result.data.nib_number,
            nibStatus: result.data.nib_status,
            npwpNumber: result.data.npwp_number,
            npwpStatus: result.data.npwp_status,
            bankName: result.data.bank_name,
            bankAccount: result.data.bank_account,
            bankStatus: result.data.bank_status,
          });
        }
      } catch (error) {
        console.log('Gagal memuat data dari API XPDC:', error);
      } finally {
        setIsLoadingLegal(false);
      }
    };

    fetchLegalDocsFromApi();
  }, []);

  const handleLogout = () => {
    setProfileModalVisible(false);
    Alert.alert(
      'Konfirmasi Keluar',
      'Apakah Anda yakin ingin keluar dari akun mitra vendor?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Keluar',
          style: 'destructive',
          onPress: () => {
            router.replace('/login');
          },
        },
      ]
    );
  };

  const playNotificationSound = (soundName: string) => {
    setSelectedSound(soundName);
    if (soundName === 'Suara Klakson Truk') {
      Vibration.vibrate([0, 400, 150, 400]);
    } else if (soundName === 'Bel Nyaring (XPDC Default)') {
      Vibration.vibrate([0, 150, 100, 150]);
    } else if (soundName === 'Chime Lembut') {
      Vibration.vibrate(100);
    } else {
      Vibration.vibrate(50);
    }
  };

  const handleStatCardPress = (type: 'order' | 'kontrak' | 'saldo' | 'transporter') => {
    if (type === 'order') {
      router.push('/(vendor-tabs)/orders');
    } else if (type === 'kontrak') {
      router.push('/(vendor-tabs)/profil?tab=kontrak');
    } else if (type === 'saldo') {
      router.push('/rincian-saldo');
    } else {
      router.push('/(vendor-tabs)/profil?tab=kendaraan');
    }
  };

  const handleOpenWhatsAppSupport = async () => {
    const phoneNumber = '628116112607';
    const message = encodeURIComponent(
      `Halo Tim Support XPDC, saya ingin meminta bantuan terkait akun vendor (${vendorName}).`
    );
    const waAppUrl = `whatsapp://send?phone=${phoneNumber}&text=${message}`;
    const waWebUrl = `https://wa.me/${phoneNumber}&text=${message}`;

    try {
      const canOpenApp = await Linking.canOpenURL(waAppUrl);
      if (canOpenApp) {
        await Linking.openURL(waAppUrl);
      } else {
        await Linking.openURL(waWebUrl);
      }
    } catch {
      Alert.alert(
        'Tidak Dapat Membuka WhatsApp',
        'Silakan hubungi nomor WhatsApp support kami di 08116112607.'
      );
    }
  };

  const handleSavePassword = () => {
    if (!oldPassword || !newPassword || !confirmPassword) {
      Alert.alert('Perhatian', 'Lengkapi semua kolom sandi terlebih dahulu.');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Gagal', 'Konfirmasi sandi baru tidak cocok.');
      return;
    }
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setModalView('main');
    Alert.alert('Berhasil', 'Kata sandi berhasil diperbarui.');
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
        <ImageBackground
          source={require('../../../assets/images/header-bg..jpeg')}
          style={styles.headerBackground}
          resizeMode="cover"
        >
          <View style={styles.topNav}>
            <View style={styles.headerAction}>
              <TouchableOpacity
                style={styles.iconCircle}
                activeOpacity={0.8}
                onPress={() => setNotifModalVisible(true)}
              >
                <MaterialCommunityIcons name="bell-outline" size={22} color="#0284C7" />
                <View style={styles.notifBadge}>
                  <Text style={styles.notifBadgeText}>2</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.iconCircle}
                activeOpacity={0.8}
                onPress={() => {
                  setModalView('main');
                  setProfileModalVisible(true);
                }}
              >
                <MaterialCommunityIcons name="account-outline" size={24} color="#0284C7" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.greetingSection}>
            <Text style={styles.greetingText}>Halo, Bapak/Ibu 👋🏻</Text>
            <Text style={styles.vendorNameLine1}>PT MAJU JAYA</Text>
            <Text style={styles.vendorNameLine2}>LOGISTIK</Text>
            <Text style={styles.subtitle}>
              selamat datang di aplikasi{'\n'}mitra vendor xpdc
            </Text>
          </View>
        </ImageBackground>

        <View style={styles.statsRow}>
          <TouchableOpacity
            style={[styles.statCard, styles.statCardBlue]}
            activeOpacity={0.7}
            onPress={() => handleStatCardPress('order')}
          >
            <View style={[styles.statIconBox, styles.statIconBlue]}>
              <MaterialCommunityIcons name="shopping" size={20} color="#FFF" />
            </View>
            <Text style={styles.statValue}>{statsData.orderAktif}</Text>
            <Text style={styles.statLabel}>Order Aktif</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.statCard, styles.statCardPurple]}
            activeOpacity={0.7}
            onPress={() => handleStatCardPress('kontrak')}
          >
            <View style={[styles.statIconBox, styles.statIconPurple]}>
              <MaterialCommunityIcons name="handshake" size={20} color="#FFF" />
            </View>
            <Text style={styles.statValue}>{statsData.kontrakFTL}</Text>
            <Text style={styles.statLabel}>Kontrak FTL</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.statCard, styles.statCardGreen]}
            activeOpacity={0.7}
            onPress={() => handleStatCardPress('saldo')}
          >
            <View style={[styles.statIconBox, styles.statIconGreen]}>
              <MaterialCommunityIcons name="wallet" size={20} color="#FFF" />
            </View>
            <Text style={[styles.statValue, styles.statValueSmall]}>{statsData.saldo}</Text>
            <Text style={styles.statLabel}>Saldo Aktif</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.statCard, styles.statCardYellow]}
            activeOpacity={0.7}
            onPress={() => handleStatCardPress('transporter')}
          >
            <View style={[styles.statIconBox, styles.statIconYellow]}>
              <MaterialCommunityIcons name="truck-fast" size={20} color="#FFF" />
            </View>
            <Text style={styles.statValue}>{statsData.transporter}</Text>
            <Text style={styles.statLabel}>Transporter</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.sectionCardWrapper}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.titleWithIcon}>
                <MaterialCommunityIcons name="star" size={22} color="#3B82F6" />
                <Text style={styles.sectionTitleText}>Performa Anda</Text>
              </View>
              <View style={styles.dropdownPill}>
                <Text style={styles.dropdownText}>7 Hari</Text>
                <MaterialCommunityIcons name="chevron-down" size={16} color="#64748B" />
              </View>
            </View>

            <View style={styles.perfRow}>
              <View style={styles.perfBox}>
                <View style={styles.perfBoxHeader}>
                  <MaterialCommunityIcons name="star" size={18} color="#F59E0B" />
                  <Text style={styles.perfBoxLabel}>Rating Vendor</Text>
                </View>
                <View style={styles.perfValueRow}>
                  <Text style={styles.perfValueLarge}>4.8</Text>
                  <Text style={styles.perfValueSub}>/ 5</Text>
                </View>
                <View style={styles.starRow}>
                  <MaterialCommunityIcons name="star" size={14} color="#F59E0B" />
                  <MaterialCommunityIcons name="star" size={14} color="#F59E0B" />
                  <MaterialCommunityIcons name="star" size={14} color="#F59E0B" />
                  <MaterialCommunityIcons name="star" size={14} color="#F59E0B" />
                  <MaterialCommunityIcons name="star-half-full" size={14} color="#F59E0B" />
                </View>
                <Text style={styles.perfSubTextGreen}>↑ 0.1 dari minggu lalu</Text>
              </View>

              <View style={styles.perfBox}>
                <View style={styles.perfBoxHeader}>
                  <MaterialCommunityIcons name="clock-outline" size={18} color="#0284C7" />
                  <Text style={styles.perfBoxLabel}>On Time Delivery</Text>
                </View>
                <View style={styles.perfDeliveryRow}>
                  <View>
                    <Text style={styles.perfValueLarge}>98%</Text>
                    <Text style={styles.perfSubTextGreen}>↑ 2%</Text>
                    <Text style={styles.perfDeliveryNote}>2% dari minggu lalu</Text>
                  </View>
                  <View style={styles.perfCircleRing} />
                </View>
              </View>
            </View>

            <View style={styles.legendRow}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#3B82F6' }]} />
                <Text style={styles.legendText}>Rating Vendor</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#10B981' }]} />
                <Text style={styles.legendText}>On Time Delivery</Text>
              </View>
            </View>

            <LineChart
              data={{
                labels: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'],
                datasets: [
                  {
                    data: [58, 75, 68, 78, 85, 88, 90],
                    color: () => '#3B82F6',
                    strokeWidth: 2.5,
                  },
                  {
                    data: [72, 85, 80, 89, 94, 91, 98],
                    color: () => '#10B981',
                    strokeWidth: 2.5,
                  },
                ],
              }}
              width={screenWidth - 64}
              height={170}
              chartConfig={{
                backgroundColor: '#FFF',
                backgroundGradientFrom: '#FFF',
                backgroundGradientTo: '#FFF',
                decimalPlaces: 0,
                color: () => '#CBD5E1',
                labelColor: () => '#64748B',
                propsForDots: { r: '3.5', strokeWidth: '1.5', stroke: '#FFF' },
              }}
              bezier
              withInnerLines={true}
              withOuterLines={false}
              style={styles.lineChartStyle}
            />
          </View>
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.sectionCardWrapper}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.titleWithIcon}>
                <MaterialCommunityIcons name="text-box-outline" size={22} color="#3B82F6" />
                <Text style={styles.sectionTitleText}>Ringkasan Aktivitas</Text>
              </View>
              <TouchableOpacity style={styles.seeAllRow} onPress={() => setActivityModalVisible(true)}>
                <Text style={styles.seeAllText}>Lihat Semua</Text>
                <MaterialCommunityIcons name="arrow-right" size={14} color="#3B82F6" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity activeOpacity={0.7} onPress={() => router.push('/(vendor-tabs)/orders')}>
              <View style={styles.activityRow}>
                <View style={[styles.activityIconCircle, { backgroundColor: '#E0F2FE' }]}>
                  <MaterialCommunityIcons name="file-document-outline" size={20} color="#0284C7" />
                </View>
                <View style={styles.activityInfo}>
                  <Text style={styles.activityTitle}>Order Baru #XPDC-20261104-001</Text>
                  <Text style={styles.activityTime}>04 Nov 2026 • 14:30 WIB</Text>
                </View>
                <View style={[styles.statusTag, { backgroundColor: '#E0F2FE' }]}>
                  <Text style={[styles.statusTagText, { color: '#0284C7' }]}>Dalam Proses</Text>
                </View>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => router.push('/(vendor-tabs)/profil?tab=kontrak')}
            >
              <View style={styles.activityRow}>
                <View style={[styles.activityIconCircle, { backgroundColor: '#DCFCE7' }]}>
                  <MaterialCommunityIcons name="check-circle-outline" size={20} color="#16A34A" />
                </View>
                <View style={styles.activityInfo}>
                  <Text style={styles.activityTitle}>Kontrak FTL Disetujui</Text>
                  <Text style={styles.activityTime}>03 Nov 2026 • 16:20 WIB</Text>
                </View>
                <View style={[styles.statusTag, { backgroundColor: '#DCFCE7' }]}>
                  <Text style={[styles.statusTagText, { color: '#16A34A' }]}>Aktif</Text>
                </View>
              </View>
            </TouchableOpacity>

            <TouchableOpacity activeOpacity={0.7} onPress={() => router.push('/rincian-saldo')}>
              <View style={[styles.activityRow, styles.activityRowNoBorder]}>
                <View style={[styles.activityIconCircle, { backgroundColor: '#F3E8FF' }]}>
                  <MaterialCommunityIcons name="wallet-outline" size={20} color="#9333EA" />
                </View>
                <View style={styles.activityInfo}>
                  <Text style={styles.activityTitle}>Saldo Bertambah</Text>
                  <Text style={styles.activityTime}>02 Nov 2026 • 11:15 WIB</Text>
                </View>
                <View style={[styles.statusTag, { backgroundColor: '#F3E8FF' }]}>
                  <Text style={[styles.statusTagText, { color: '#9333EA' }]}>+ Rp 2.000.000</Text>
                </View>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.sectionContainer, styles.supportSectionMargin]}>
          <View style={styles.supportCard}>
            <MaterialCommunityIcons
              name="headset"
              size={42}
              color="#FFF"
              style={styles.supportIconMargin}
            />
            <View style={styles.supportInfoFlex}>
              <Text style={styles.supportTitle}>Butuh Bantuan?</Text>
              <Text style={styles.supportSub}>Hubungi tim support kami 24/7</Text>
            </View>
            <TouchableOpacity
              style={styles.chatButtonPill}
              activeOpacity={0.85}
              onPress={handleOpenWhatsAppSupport}
            >
              <MaterialCommunityIcons name="chat-outline" size={16} color="#1D4ED8" />
              <Text style={styles.chatButtonText}>Chat Sekarang</Text>
              <MaterialCommunityIcons name="arrow-right" size={14} color="#1D4ED8" />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <Modal visible={activityModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlayBottom}>
          <View style={styles.modalContainerBottom}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>Semua Ringkasan Aktivitas</Text>
              <TouchableOpacity onPress={() => setActivityModalVisible(false)}>
                <MaterialCommunityIcons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={styles.modalScrollMax}>
              <TouchableOpacity
                style={styles.docCardItem}
                activeOpacity={0.7}
                onPress={() => {
                  setActivityModalVisible(false);
                  router.push('/(vendor-tabs)/orders');
                }}
              >
                <View style={[styles.docIconBox, { backgroundColor: '#E0F2FE' }]}>
                  <MaterialCommunityIcons name="file-document-outline" size={20} color="#0284C7" />
                </View>
                <View style={styles.docInfoFlex}>
                  <Text style={styles.docInfoTitle}>Order Baru #XPDC-20261104-001</Text>
                  <Text style={styles.docInfoSub}>04 Nov 2026 • Status: Dalam Proses (Mid Mile)</Text>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={18} color="#94A3B8" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.docCardItem}
                activeOpacity={0.7}
                onPress={() => {
                  setActivityModalVisible(false);
                  router.push('/(vendor-tabs)/profil?tab=kontrak');
                }}
              >
                <View style={[styles.docIconBox, { backgroundColor: '#DCFCE7' }]}>
                  <MaterialCommunityIcons name="check-circle-outline" size={20} color="#16A34A" />
                </View>
                <View style={styles.docInfoFlex}>
                  <Text style={styles.docInfoTitle}>Kontrak FTL Disetujui</Text>
                  <Text style={styles.docInfoSub}>03 Nov 2026 • Status: Aktif</Text>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={18} color="#94A3B8" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.docCardItem}
                activeOpacity={0.7}
                onPress={() => {
                  setActivityModalVisible(false);
                  router.push('/rincian-saldo');
                }}
              >
                <View style={[styles.docIconBox, { backgroundColor: '#F3E8FF' }]}>
                  <MaterialCommunityIcons name="wallet-outline" size={20} color="#9333EA" />
                </View>
                <View style={styles.docInfoFlex}>
                  <Text style={styles.docInfoTitle}>Saldo Bertambah (+ Rp 2.000.000)</Text>
                  <Text style={styles.docInfoSub}>02 Nov 2026 • Mutasi Dompet Vendor</Text>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={18} color="#94A3B8" />
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal visible={notifModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlayCenter}>
          <View style={styles.modalContainerCenter}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>Notifikasi Order Masuk</Text>
              <TouchableOpacity onPress={() => setNotifModalVisible(false)}>
                <MaterialCommunityIcons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <TouchableOpacity
                style={styles.notifBoxBlue}
                onPress={() => {
                  setNotifModalVisible(false);
                  router.push('/(vendor-tabs)/orders');
                }}
              >
                <View style={styles.notifHeaderSub}>
                  <Text style={styles.notifTitleBlue}>Order FTL Baru 🚛</Text>
                  <Text style={styles.notifTimeText}>Barusan</Text>
                </View>
                <Text style={styles.notifMainTitle}>Jakarta → Surabaya (Fuso Bak)</Text>
                <Text style={styles.notifDescText}>
                  XPDC mengirimkan penugasan muatan baru untuk Anda.
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.notifBoxGreen}
                onPress={() => {
                  setNotifModalVisible(false);
                  router.push('/(vendor-tabs)/orders');
                }}
              >
                <View style={styles.notifHeaderSub}>
                  <Text style={styles.notifTitleGreen}>Order Reguler Baru 📦</Text>
                  <Text style={styles.notifTimeText}>2 jam lalu</Text>
                </View>
                <Text style={styles.notifMainTitle}>Bandung → Semarang (CDD Box)</Text>
                <Text style={styles.notifDescText}>
                  Muatan reguler telah disetujui oleh sistem pusat.
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal visible={profileModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlayBottom}>
          <View style={styles.modalContainerBottom}>
            {modalView === 'main' && (
              <View>
                <View style={styles.modalHeaderRow}>
                  <Text style={styles.modalTitle}>Akun & Pengaturan</Text>
                  <TouchableOpacity onPress={() => setProfileModalVisible(false)}>
                    <MaterialCommunityIcons name="close" size={20} color="#64748B" />
                  </TouchableOpacity>
                </View>

                <View style={styles.profileCardBox}>
                  <View style={styles.profileAvatar}>
                    <MaterialCommunityIcons name="office-building" size={24} color="#FFF" />
                  </View>
                  <View style={styles.docInfoFlex}>
                    <Text style={styles.profileInfoName}>{vendorName}</Text>
                    <Text style={styles.profileInfoEmail}>vendor@logistik.com • Terverifikasi</Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.modalMenuItem}
                  activeOpacity={0.7}
                  onPress={() => setModalView('notif-settings')}
                >
                  <MaterialCommunityIcons name="bell-ring-outline" size={20} color="#0284C7" />
                  <Text style={styles.modalMenuText}>Pengaturan Notifikasi</Text>
                  <MaterialCommunityIcons name="chevron-right" size={18} color="#94A3B8" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.modalMenuItem}
                  activeOpacity={0.7}
                  onPress={() => setModalView('security-settings')}
                >
                  <MaterialCommunityIcons name="shield-lock-outline" size={20} color="#059669" />
                  <Text style={styles.modalMenuText}>Keamanan & Sandi</Text>
                  <MaterialCommunityIcons name="chevron-right" size={18} color="#94A3B8" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.modalMenuItem, styles.modalMenuItemLast]}
                  activeOpacity={0.7}
                  onPress={() => setModalView('legal-settings')}
                >
                  <MaterialCommunityIcons
                    name="file-certificate-outline"
                    size={20}
                    color="#D97706"
                  />
                  <Text style={styles.modalMenuText}>Legalitas & Dokumen</Text>
                  <MaterialCommunityIcons name="chevron-right" size={18} color="#94A3B8" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.logoutButton}
                  activeOpacity={0.7}
                  onPress={handleLogout}
                >
                  <MaterialCommunityIcons name="logout" size={18} color="#DC2626" />
                  <Text style={styles.logoutButtonText}>Keluar Akun (Logout)</Text>
                </TouchableOpacity>
              </View>
            )}

            {modalView === 'notif-settings' && (
              <View>
                <View style={styles.modalHeaderRow}>
                  <View style={styles.backRow}>
                    <TouchableOpacity onPress={() => setModalView('main')}>
                      <MaterialCommunityIcons name="arrow-left" size={22} color="#0F172A" />
                    </TouchableOpacity>
                    <Text style={styles.modalTitle}>Pengaturan Notifikasi</Text>
                  </View>
                  <TouchableOpacity onPress={() => setProfileModalVisible(false)}>
                    <MaterialCommunityIcons name="close" size={20} color="#64748B" />
                  </TouchableOpacity>
                </View>

                <Text style={styles.settingDescText}>
                  Atur preferensi pemberitahuan push notification untuk akun vendor Anda.
                </Text>

                <View style={styles.switchRowItem}>
                  <View style={styles.switchTextFlex}>
                    <Text style={styles.switchTitle}>Order FTL Baru & Lelang</Text>
                    <Text style={styles.switchSub}>Notifikasi penugasan muatan truk penuh.</Text>
                  </View>
                  <Switch
                    value={pushOrderFtl}
                    onValueChange={setPushOrderFtl}
                    trackColor={{ true: '#0284C7', false: '#CBD5E1' }}
                  />
                </View>

                <View style={styles.switchRowItem}>
                  <View style={styles.switchTextFlex}>
                    <Text style={styles.switchTitle}>Order Reguler & Status</Text>
                    <Text style={styles.switchSub}>Pemberitahuan perubahan status pengiriman.</Text>
                  </View>
                  <Switch
                    value={pushOrderReguler}
                    onValueChange={setPushOrderReguler}
                    trackColor={{ true: '#0284C7', false: '#CBD5E1' }}
                  />
                </View>

                <View style={styles.switchRowItem}>
                  <View style={styles.switchTextFlex}>
                    <Text style={styles.switchTitle}>Mutasi & Saldo Wallet</Text>
                    <Text style={styles.switchSub}>Notifikasi dana masuk dan pencairan.</Text>
                  </View>
                  <Switch
                    value={pushSaldo}
                    onValueChange={setPushSaldo}
                    trackColor={{ true: '#0284C7', false: '#CBD5E1' }}
                  />
                </View>

                <TouchableOpacity
                  style={styles.modalMenuItem}
                  activeOpacity={0.7}
                  onPress={() => setModalView('sound-picker')}
                >
                  <MaterialCommunityIcons name="volume-high" size={20} color="#0284C7" />
                  <View style={styles.docInfoFlex}>
                    <Text style={styles.modalMenuText}>Nada Notifikasi</Text>
                    <Text style={styles.docInfoSub}>{selectedSound}</Text>
                  </View>
                  <MaterialCommunityIcons name="chevron-right" size={18} color="#94A3B8" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={() => {
                    setProfileModalVisible(false);
                    Alert.alert('Berhasil', 'Pengaturan disimpan.');
                  }}
                >
                  <Text style={styles.primaryButtonText}>Simpan Pengaturan</Text>
                </TouchableOpacity>
              </View>
            )}

            {modalView === 'sound-picker' && (
              <View>
                <View style={styles.modalHeaderRow}>
                  <View style={styles.backRow}>
                    <TouchableOpacity onPress={() => setModalView('notif-settings')}>
                      <MaterialCommunityIcons name="arrow-left" size={22} color="#0F172A" />
                    </TouchableOpacity>
                    <Text style={styles.modalTitle}>Pilih Nada Notifikasi</Text>
                  </View>
                  <TouchableOpacity onPress={() => setProfileModalVisible(false)}>
                    <MaterialCommunityIcons name="close" size={20} color="#64748B" />
                  </TouchableOpacity>
                </View>

                {soundList.map((sound) => {
                  const active = selectedSound === sound;
                  return (
                    <TouchableOpacity
                      key={sound}
                      style={styles.modalMenuItem}
                      onPress={() => playNotificationSound(sound)}
                    >
                      <Text
                        style={[
                          styles.modalMenuText,
                          active && { fontWeight: '700', color: '#0284C7' },
                        ]}
                      >
                        {sound}
                      </Text>
                      {active && <MaterialCommunityIcons name="check" size={20} color="#0284C7" />}
                    </TouchableOpacity>
                  );
                })}

                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={() => setModalView('notif-settings')}
                >
                  <Text style={styles.primaryButtonText}>Selesai</Text>
                </TouchableOpacity>
              </View>
            )}

            {modalView === 'security-settings' && (
              <View>
                <View style={styles.modalHeaderRow}>
                  <View style={styles.backRow}>
                    <TouchableOpacity onPress={() => setModalView('main')}>
                      <MaterialCommunityIcons name="arrow-left" size={22} color="#0F172A" />
                    </TouchableOpacity>
                    <Text style={styles.modalTitle}>Keamanan & Sandi</Text>
                  </View>
                  <TouchableOpacity onPress={() => setProfileModalVisible(false)}>
                    <MaterialCommunityIcons name="close" size={20} color="#64748B" />
                  </TouchableOpacity>
                </View>

                <TextInput
                  style={styles.input}
                  placeholder="Sandi saat ini"
                  placeholderTextColor="#94A3B8"
                  secureTextEntry
                  value={oldPassword}
                  onChangeText={setOldPassword}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Sandi baru"
                  placeholderTextColor="#94A3B8"
                  secureTextEntry
                  value={newPassword}
                  onChangeText={setNewPassword}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Konfirmasi sandi baru"
                  placeholderTextColor="#94A3B8"
                  secureTextEntry
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                />

                <TouchableOpacity style={styles.primaryButton} onPress={handleSavePassword}>
                  <Text style={styles.primaryButtonText}>Simpan Sandi</Text>
                </TouchableOpacity>
              </View>
            )}

            {modalView === 'legal-settings' && (
              <View>
                <View style={styles.modalHeaderRow}>
                  <View style={styles.backRow}>
                    <TouchableOpacity onPress={() => setModalView('main')}>
                      <MaterialCommunityIcons name="arrow-left" size={22} color="#0F172A" />
                    </TouchableOpacity>
                    <Text style={styles.modalTitle}>Legalitas & Dokumen</Text>
                  </View>
                  <TouchableOpacity onPress={() => setProfileModalVisible(false)}>
                    <MaterialCommunityIcons name="close" size={20} color="#64748B" />
                  </TouchableOpacity>
                </View>

                <Text style={styles.settingDescText}>
                  {isLoadingLegal ? 'Memuat data dokumen...' : 'Status verifikasi dokumen perusahaan.'}
                </Text>

                <View style={styles.docCardItem}>
                  <View style={styles.docInfoFlex}>
                    <Text style={styles.docInfoTitle}>NIB: {legalDocs.nibNumber}</Text>
                    <Text style={styles.docInfoSub}>Status: {legalDocs.nibStatus}</Text>
                  </View>
                </View>

                <View style={styles.docCardItem}>
                  <View style={styles.docInfoFlex}>
                    <Text style={styles.docInfoTitle}>NPWP: {legalDocs.npwpNumber}</Text>
                    <Text style={styles.docInfoSub}>Status: {legalDocs.npwpStatus}</Text>
                  </View>
                </View>

                <View style={styles.docCardItem}>
                  <View style={styles.docInfoFlex}>
                    <Text style={styles.docInfoTitle}>
                      Rekening {legalDocs.bankName}: {legalDocs.bankAccount}
                    </Text>
                    <Text style={styles.docInfoSub}>Status: {legalDocs.bankStatus}</Text>
                  </View>
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}