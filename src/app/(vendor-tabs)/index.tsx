import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  ImageBackground,
  Linking,
  Modal,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { styles } from '../../styles/vendor/index.styles';
import { apiRequest, clearAuthToken } from '../../services/mitra-api';
import { SkeletonBlock } from '../../components/skeleton-block';
import { useAppAlert } from '../../components/app-alert-provider';

const soundList = [
  'Bel Nyaring (XPDC Default)',
  'Suara Klakson Truk',
  'Chime Lembut',
  'Getar Saja (Silent)',
];

export default function VendorDashboard() {
  const router = useRouter();
  const showAlert = useAppAlert();

  const [vendorName, setVendorName] = useState('Mitra XPDC');

  const [statsData, setStatsData] = useState({
    orderAktif: 0,
    kontrakFTL: 0,
    saldo: 'Rp 0',
    transporter: 0,
  });
  const [isLoadingDashboard, setIsLoadingDashboard] = useState(true);

  const [notifModalVisible, setNotifModalVisible] = useState(false);
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [modalView, setModalView] = useState<
    'main' | 'notif-settings' | 'sound-picker' | 'security-settings' | 'legal-settings'
  >('main');

  const [selectedSound, setSelectedSound] = useState('Suara Klakson Truk');
  const [pushOrderFtl, setPushOrderFtl] = useState(true);
  const [pushOrderReguler, setPushOrderReguler] = useState(true);
  const [pushSaldo, setPushSaldo] = useState(true);

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [legalDocs, setLegalDocs] = useState({
    nibNumber: '', nibStatus: '', npwpNumber: '', npwpStatus: '',
    bankName: '', bankAccount: '', bankStatus: '',
  });
  const [isLoadingLegal, setIsLoadingLegal] = useState(false);

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      try {
        const [dashboard, profile] = await Promise.all([
          apiRequest<{ stats: { order_aktif: number; kontrak_ftl: number; saldo_aktif: number; transporter: number } }>('vendor/dashboard'),
          apiRequest<{ profile: { name: string; email: string } }>('vendor/profile'),
        ]);
        if (!active) return;
        setStatsData({
          orderAktif: Number(dashboard.stats?.order_aktif || 0),
          kontrakFTL: Number(dashboard.stats?.kontrak_ftl || 0),
          saldo: `Rp ${Number(dashboard.stats?.saldo_aktif || 0).toLocaleString('id-ID')}`,
          transporter: Number(dashboard.stats?.transporter || 0),
        });
        if (profile.profile?.name) setVendorName(profile.profile.name);
      } catch (error) {
        console.warn('Gagal memuat data dashboard mitra:', error);
      } finally {
        if (active) setIsLoadingDashboard(false);
      }
    };
    void loadDashboard();
    return () => { active = false; };
  }, []);

  const fetchLegalDocsFromApi = async () => {
    try {
      const legal = await apiRequest<{ nib_number: string | null; nib_status: string | null; npwp_number: string | null; npwp_status: string | null; bank_name: string | null; bank_account: string | null; bank_status: string | null }>('vendor/legal-documents');
      setLegalDocs({
        nibNumber: legal.nib_number || '', nibStatus: legal.nib_status || '',
        npwpNumber: legal.npwp_number || '', npwpStatus: legal.npwp_status || '',
        bankName: legal.bank_name || '', bankAccount: legal.bank_account || '', bankStatus: legal.bank_status || '',
      });
    } catch (error) {
      console.warn('Gagal memuat dokumen legalitas mitra:', error);
    } finally {
      setIsLoadingLegal(false);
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
      showAlert(
        'Tidak Dapat Membuka WhatsApp',
        'Silakan hubungi nomor WhatsApp support kami di 08116112607.'
      );
    }
  };

  const handleLogout = async () => {
    try {
      await apiRequest('auth/logout', { method: 'POST' });
    } catch (error) {
      console.warn('Gagal mengakhiri sesi di server:', error);
    } finally {
      await clearAuthToken();
      setProfileModalVisible(false);
      router.replace('/(auth)/login' as any);
    }
  };

  const handleSavePassword = () => {
    if (!oldPassword || !newPassword || !confirmPassword) {
      showAlert('Perhatian', 'Lengkapi semua kolom sandi terlebih dahulu.');
      return;
    }
    if (newPassword !== confirmPassword) {
      showAlert('Gagal', 'Konfirmasi sandi baru tidak cocok.');
      return;
    }
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setModalView('main');
    showAlert('Belum tersedia', 'Endpoint perubahan kata sandi belum tersedia. Kata sandi tidak diubah.');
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
            <Text style={styles.vendorNameLine1}>{vendorName.toUpperCase()}</Text>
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
            {isLoadingDashboard ? (
              <SkeletonBlock style={{ width: 36, height: 22, marginVertical: 2 }} />
            ) : (
              <Text style={styles.statValue}>{statsData.orderAktif}</Text>
            )}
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
            {isLoadingDashboard ? (
              <SkeletonBlock style={{ width: 36, height: 22, marginVertical: 2 }} />
            ) : (
              <Text style={styles.statValue}>{statsData.kontrakFTL}</Text>
            )}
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
            {isLoadingDashboard ? (
              <SkeletonBlock style={{ width: 56, height: 18, marginVertical: 4 }} />
            ) : (
              <Text style={[styles.statValue, styles.statValueSmall]}>{statsData.saldo}</Text>
            )}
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
            {isLoadingDashboard ? (
              <SkeletonBlock style={{ width: 36, height: 22, marginVertical: 2 }} />
            ) : (
              <Text style={styles.statValue}>{statsData.transporter}</Text>
            )}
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
            </View>
            <View style={styles.chartContainer}>
              <View style={styles.chartPlotRow}>
                <View style={styles.chartYAxis}>
                  {['100', '75', '50', '25', '0'].map((value) => (
                    <Text key={value} style={styles.chartAxisLabel}>
                      {value}
                    </Text>
                  ))}
                </View>
                <View style={styles.chartPlot}>
                  {[0, 1, 2, 3, 4].map((line) => (
                    <View key={line} style={styles.chartGridLine} />
                  ))}
                  <View pointerEvents="none" style={styles.chartEmptyMessage}>
                    <Text style={styles.chartEmptyText}>Belum ada data performa</Text>
                  </View>
                </View>
              </View>
              <View style={styles.chartXAxis}>
                {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((day) => (
                  <Text key={day} style={styles.chartAxisLabel}>
                    {day}
                  </Text>
                ))}
              </View>
            </View>
          </View>
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.sectionCardWrapper}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.titleWithIcon}>
                <MaterialCommunityIcons name="text-box-outline" size={22} color="#3B82F6" />
                <Text style={styles.sectionTitleText}>Ringkasan Aktivitas</Text>
              </View>
            </View>
            <Text style={styles.activityTime}>Aktivitas belum tersedia dari API.</Text>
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


      <Modal visible={notifModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlayCenter}>
          <View style={styles.modalContainerCenter}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>Notifikasi</Text>
              <TouchableOpacity onPress={() => setNotifModalVisible(false)}>
                <MaterialCommunityIcons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>
            <Text style={styles.activityTime}>Endpoint notifikasi belum tersedia.</Text>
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
                    showAlert('Belum tersedia', 'Preferensi notifikasi belum disimpan ke server.');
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
                      onPress={() => setSelectedSound(sound)}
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
