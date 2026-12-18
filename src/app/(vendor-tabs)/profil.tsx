import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  ImageBackground,
  Linking,
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { styles } from '../../styles/vendor/profil.styles';

// GANTI URL API DI SINI
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'https://api.xpdc-logistik.com/v1';

interface LegalDocumentItem {
  id: string;
  docLabel: string;
  docNumber: string;
  status: 'Terverifikasi' | 'Menunggu API' | 'Perlu Update';
  pdfFileName: string;
  pdfUrl?: string;
}

interface VendorProfileData {
  companyName: string;
  roleLabel: string;
  picName: string;
  address: string;
  npwp: string;
  email: string;
  phone: string;
  legalDocuments: LegalDocumentItem[];
}

type XpdcServiceOption =
  | 'FTL - Direct'
  | 'FTL - Distribusi'
  | 'FTL - Daily Rent (12 Jam)'
  | 'FTL - Daily Rent (24 Jam)';

type XpdcFleetUnitOption =
  | 'CDD BOX'
  | 'CDDL BOX'
  | 'PICKUP BOX'
  | 'TRONTON WINGBOX'
  | 'FUSO BOX'
  | 'CDE BOX'
  | 'BLIND VAN'
  | 'CDDL BAK'
  | 'SEMI CDE BOX'
  | 'E-BLINDVAN';

interface ContractItem {
  id: string;
  contractNumber: string;
  title: string;
  partnerName: string;
  serviceType: XpdcServiceOption;
  fleetUnit: XpdcFleetUnitOption;
  routeArea: string;
  startDate: string;
  endDate: string;
  status: 'Aktif' | 'Berakhir';
  notes: string;
  pdfFileName: string;
  pdfUrl?: string;
}

interface VehiclePhotos {
  front: string;
  back: string;
  left: string;
  right: string;
  kir: string;
  stnk: string;
}

interface VehicleDocsPdf {
  kirPdfFileName: string;
  kirPdfUrl?: string;
  stnkPdfFileName: string;
  stnkPdfUrl?: string;
}

interface VehicleItem {
  id: string;
  truckType: XpdcFleetUnitOption;
  plateNumber: string;
  kirNumber: string;
  stnkNumber: string;
  odometerKm: string;
  unitCount: number;
  status: 'Siap Operasional' | 'Beroperasi di Jalan';
  photos: VehiclePhotos;
  docsPdf: VehicleDocsPdf;
}

interface DriverItem {
  id: string;
  name: string;
  type: 'lintas' | 'intercity';
  nik: string;
  phone: string;
  areaOrRoute: string;
  status: 'Aktif' | 'Bertugas' | 'Nonaktif';
  simNumber: string;
  simType: 'SIM A' | 'SIM B1 Umum' | 'SIM B2 Umum';
  simExpiry: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  ktpPhoto: string;
  simPhoto: string;
  selfieKtpPhoto: string;
  ktpPdfFileName: string;
  ktpPdfUrl?: string;
  simPdfFileName: string;
  simPdfUrl?: string;
  selfieKtpPdfFileName: string;
  selfieKtpPdfUrl?: string;
}

const SERVICE_OPTIONS: XpdcServiceOption[] = [
  'FTL - Direct',
  'FTL - Distribusi',
  'FTL - Daily Rent (12 Jam)',
  'FTL - Daily Rent (24 Jam)',
];

const FLEET_UNIT_OPTIONS: XpdcFleetUnitOption[] = [
  'CDD BOX',
  'CDDL BOX',
  'PICKUP BOX',
  'TRONTON WINGBOX',
  'FUSO BOX',
  'CDE BOX',
  'BLIND VAN',
  'CDDL BAK',
  'SEMI CDE BOX',
  'E-BLINDVAN',
];

const SIM_TYPE_OPTIONS: ('SIM A' | 'SIM B1 Umum' | 'SIM B2 Umum')[] = [
  'SIM A',
  'SIM B1 Umum',
  'SIM B2 Umum',
];

const DRIVER_STATUS_OPTIONS: ('Semua' | 'Aktif' | 'Bertugas' | 'Nonaktif')[] = [
  'Semua',
  'Aktif',
  'Bertugas',
  'Nonaktif',
];

const INITIAL_PROFILE: VendorProfileData = {
  companyName: 'PT Logistik Amanah',
  roleLabel: 'Vendor Mitra XPDC',
  picName: 'Hendra Wijaya (Direktur Operasional)',
  address: 'Jl. Industri Raya Blok C No. 18, Tangerang, Banten',
  npwp: '02.456.789.1-416.000',
  email: 'vendor@logistik.com',
  phone: '08123456789',
  legalDocuments: [
    {
      id: 'leg-nib',
      docLabel: 'NIB (Nomor Induk Berusaha)',
      docNumber: '9120004819203',
      status: 'Terverifikasi',
      pdfFileName: 'NIB_PT_Logistik_Amanah.pdf',
    },
    {
      id: 'leg-akta',
      docLabel: 'Akta Pendirian & SK Kemenkumham',
      docNumber: 'AHU-0041928.AH.01.01.2022',
      status: 'Terverifikasi',
      pdfFileName: 'Akta_Kemenkumham_PT_Logistik_Amanah.pdf',
    },
    {
      id: 'leg-izin',
      docLabel: 'SIUP / Izin Operasional Angkutan Barang',
      docNumber: 'IOA-XPDC-2026-884',
      status: 'Menunggu API',
      pdfFileName: 'Izin_Operasional_Angkutan_XPDC.pdf',
    },
  ],
};

const INITIAL_CONTRACTS: ContractItem[] = [
  {
    id: 'ctr-1',
    contractNumber: 'KTR-XPDC-2026-001',
    title: 'Kontrak Logistik FTL - Direct Batch 1',
    partnerName: 'PT Xentra Platform Digital Cargo',
    serviceType: 'FTL - Direct',
    fleetUnit: 'FUSO BOX',
    routeArea: 'Jabodetabek - Jawa Barat - Jawa Tengah',
    startDate: '01 Jan 2026',
    endDate: '31 Des 2026',
    status: 'Aktif',
    notes: 'Pengiriman langsung satu armada ke tujuan dengan SLA tepat waktu dan POD lengkap.',
    pdfFileName: 'Kontrak_FTL_Direct_Batch_1_XPDC.pdf',
  },
  {
    id: 'ctr-2',
    contractNumber: 'KTR-XPDC-2026-002',
    title: 'Kontrak Distribusi Lintas Jawa',
    partnerName: 'PT Xentra Platform Digital Cargo',
    serviceType: 'FTL - Distribusi',
    fleetUnit: 'TRONTON WINGBOX',
    routeArea: 'Lintas Jawa (Jakarta - Semarang - Surabaya)',
    startDate: '15 Jan 2026',
    endDate: '31 Jan 2027',
    status: 'Aktif',
    notes: 'Mencakup pengiriman distribusi terjadwal dan pemantauan armada aktif di jalur utama.',
    pdfFileName: 'Kontrak_FTL_Distribusi_Lintas_Jawa_XPDC.pdf',
  },
];

const INITIAL_VEHICLES: VehicleItem[] = [
  {
    id: 'veh-1',
    truckType: 'FUSO BOX',
    plateNumber: 'B 9120 KXP',
    kirNumber: 'KIR-JKT-88210',
    stnkNumber: 'STNK-449102-A',
    odometerKm: '48.250 km',
    unitCount: 14,
    status: 'Siap Operasional',
    photos: {
      front: '',
      back: '',
      left: '',
      right: '',
      kir: '',
      stnk: '',
    },
    docsPdf: {
      kirPdfFileName: 'KIR_B9120KXP.pdf',
      stnkPdfFileName: 'STNK_B9120KXP.pdf',
    },
  },
  {
    id: 'veh-2',
    truckType: 'CDD BOX',
    plateNumber: 'B 8451 VXP',
    kirNumber: 'KIR-BKS-55192',
    stnkNumber: 'STNK-772310-B',
    odometerKm: '63.900 km',
    unitCount: 10,
    status: 'Beroperasi di Jalan',
    photos: {
      front: '',
      back: '',
      left: '',
      right: '',
      kir: '',
      stnk: '',
    },
    docsPdf: {
      kirPdfFileName: 'KIR_B8451VXP.pdf',
      stnkPdfFileName: 'STNK_B8451VXP.pdf',
    },
  },
];

const INITIAL_DRIVERS: DriverItem[] = [
  {
    id: 'drv-1',
    name: 'Budi Santoso',
    type: 'lintas',
    nik: '3275011208880001',
    phone: '08198765432',
    areaOrRoute: 'Jawa - Sumatra',
    status: 'Aktif',
    simNumber: '880192837465',
    simType: 'SIM B2 Umum',
    simExpiry: '12 Agu 2028',
    emergencyContactName: 'Siti Aminah',
    emergencyContactPhone: '081344556677',
    ktpPhoto: '',
    simPhoto: '',
    selfieKtpPhoto: '',
    ktpPdfFileName: 'KTP_Budi_Santoso.pdf',
    simPdfFileName: 'SIM_Budi_Santoso.pdf',
    selfieKtpPdfFileName: 'Selfie_KTP_Budi_Santoso.pdf',
  },
  {
    id: 'drv-2',
    name: 'Ahmad Fauzi',
    type: 'intercity',
    nik: '3671022405920004',
    phone: '08129876543',
    areaOrRoute: 'Jabodetabek',
    status: 'Bertugas',
    simNumber: '991827364510',
    simType: 'SIM B1 Umum',
    simExpiry: '20 Mei 2027',
    emergencyContactName: 'Rina Fauzi',
    emergencyContactPhone: '085677889900',
    ktpPhoto: '',
    simPhoto: '',
    selfieKtpPhoto: '',
    ktpPdfFileName: 'KTP_Ahmad_Fauzi.pdf',
    simPdfFileName: 'SIM_Ahmad_Fauzi.pdf',
    selfieKtpPdfFileName: 'Selfie_KTP_Ahmad_Fauzi.pdf',
  },
];

function isRenderableImageUri(uri: string) {
  const trimmed = uri.trim();
  return (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('file://') ||
    trimmed.startsWith('content://') ||
    trimmed.startsWith('data:image/')
  );
}

async function pickImageFromDevice(
  title: string,
  onPicked: (uri: string) => void,
  preferCamera = false
) {
  try {
    const ImagePicker = await import('expo-image-picker');
    const permission = preferCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        'Izin Diperlukan',
        preferCamera
          ? 'Izinkan akses kamera untuk mengambil foto.'
          : 'Izinkan akses galeri/penyimpanan untuk mengupload foto.'
      );
      return;
    }

    const result = preferCamera
      ? await ImagePicker.launchCameraAsync({
          mediaTypes: ['images'],
          quality: 0.8,
          allowsEditing: false,
        })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          quality: 0.8,
          allowsEditing: false,
        });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      onPicked(result.assets[0].uri);
    }
  } catch {
    Alert.alert(
      `Upload ${title}`,
      'Modul expo-image-picker belum terpasang atau kamu dapat menempelkan URL/path foto secara langsung pada kolom di bawah.'
    );
  }
}

export default function ProfileScreen() {
  const params = useLocalSearchParams();

  const [activeTab, setActiveTab] = useState<'profile' | 'kontrak' | 'kendaraan' | 'driver'>(
    'profile'
  );
  const [driverSubTab, setDriverSubTab] = useState<'lintas' | 'intercity'>('lintas');

  // State Data Profil & Legalitas
  const [profile, setProfile] = useState<VendorProfileData>(INITIAL_PROFILE);
  const [editProfileModal, setEditProfileModal] = useState(false);
  const [draftCompanyName, setDraftCompanyName] = useState(INITIAL_PROFILE.companyName);
  const [draftRoleLabel, setDraftRoleLabel] = useState(INITIAL_PROFILE.roleLabel);
  const [draftPicName, setDraftPicName] = useState(INITIAL_PROFILE.picName);
  const [draftAddress, setDraftAddress] = useState(INITIAL_PROFILE.address);
  const [draftNpwp, setDraftNpwp] = useState(INITIAL_PROFILE.npwp);
  const [draftEmail, setDraftEmail] = useState(INITIAL_PROFILE.email);
  const [draftPhone, setDraftPhone] = useState(INITIAL_PROFILE.phone);
  const [draftLegalDocs, setDraftLegalDocs] = useState<LegalDocumentItem[]>(
    INITIAL_PROFILE.legalDocuments
  );

  // State Kontrak FTL
  const [contracts] = useState<ContractItem[]>(INITIAL_CONTRACTS);
  const [expandedContractIds, setExpandedContractIds] = useState<Record<string, boolean>>({
    'ctr-1': true,
  });
  const [contractSearch, setContractSearch] = useState('');
  const [contractFilter, setContractFilter] = useState<'Semua' | 'Aktif' | 'Berakhir'>('Semua');
  const [contractServiceFilter, setContractServiceFilter] = useState<'Semua' | XpdcServiceOption>(
    'Semua'
  );

  // State Data Kendaraan (tanpa Nama Armada)
  const [vehicles, setVehicles] = useState<VehicleItem[]>(INITIAL_VEHICLES);
  const [expandedVehicleIds, setExpandedVehicleIds] = useState<Record<string, boolean>>({
    'veh-1': true,
  });
  const [vehicleSearch, setVehicleSearch] = useState('');
  const [vehicleFilter, setVehicleFilter] = useState<
    'Semua' | 'Siap Operasional' | 'Beroperasi di Jalan'
  >('Semua');
  const [vehicleTruckFilter, setVehicleTruckFilter] = useState<'Semua' | XpdcFleetUnitOption>(
    'Semua'
  );
  const [vehicleModalVisible, setVehicleModalVisible] = useState(false);
  const [editingVehicleId, setEditingVehicleId] = useState<string | null>(null);
  const [vehicleTruckType, setVehicleTruckType] = useState<XpdcFleetUnitOption>('CDD BOX');
  const [vehiclePlateNumber, setVehiclePlateNumber] = useState('');
  const [vehicleKirNumber, setVehicleKirNumber] = useState('');
  const [vehicleStnkNumber, setVehicleStnkNumber] = useState('');
  const [vehicleOdometer, setVehicleOdometer] = useState('');
  const [vehicleUnits, setVehicleUnits] = useState('');
  const [vehicleStatus, setVehicleStatus] = useState<'Siap Operasional' | 'Beroperasi di Jalan'>(
    'Siap Operasional'
  );
  const [photoFront, setPhotoFront] = useState('');
  const [photoBack, setPhotoBack] = useState('');
  const [photoLeft, setPhotoLeft] = useState('');
  const [photoRight, setPhotoRight] = useState('');
  const [photoKir, setPhotoKir] = useState('');
  const [photoStnk, setPhotoStnk] = useState('');
  const [kirPdfFileName, setKirPdfFileName] = useState('');
  const [kirPdfUrl, setKirPdfUrl] = useState('');
  const [stnkPdfFileName, setStnkPdfFileName] = useState('');
  const [stnkPdfUrl, setStnkPdfUrl] = useState('');

  // State Driver
  const [drivers, setDrivers] = useState<DriverItem[]>(INITIAL_DRIVERS);
  const [expandedDriverIds, setExpandedDriverIds] = useState<Record<string, boolean>>({
    'drv-1': true,
  });
  const [driverSearch, setDriverSearch] = useState('');
  const [driverAreaFilter, setDriverAreaFilter] = useState('Semua');
  const [driverStatusFilter, setDriverStatusFilter] = useState<
    'Semua' | 'Aktif' | 'Bertugas' | 'Nonaktif'
  >('Semua');
  const [driverModalVisible, setDriverModalVisible] = useState(false);
  const [editingDriverId, setEditingDriverId] = useState<string | null>(null);
  const [driverName, setDriverName] = useState('');
  const [driverType, setDriverType] = useState<'lintas' | 'intercity'>('lintas');
  const [driverNik, setDriverNik] = useState('');
  const [driverPhone, setDriverPhone] = useState('');
  const [driverAreaOrRoute, setDriverAreaOrRoute] = useState('');
  const [driverStatus, setDriverStatus] = useState<'Aktif' | 'Bertugas' | 'Nonaktif'>('Aktif');
  const [driverSimNumber, setDriverSimNumber] = useState('');
  const [driverSimType, setDriverSimType] = useState<'SIM A' | 'SIM B1 Umum' | 'SIM B2 Umum'>(
    'SIM B1 Umum'
  );
  const [driverSimExpiry, setDriverSimExpiry] = useState('');
  const [driverEmergencyName, setDriverEmergencyName] = useState('');
  const [driverEmergencyPhone, setDriverEmergencyPhone] = useState('');
  const [driverKtpPhoto, setDriverKtpPhoto] = useState('');
  const [driverSimPhoto, setDriverSimPhoto] = useState('');
  const [driverSelfieKtpPhoto, setDriverSelfieKtpPhoto] = useState('');
  const [driverKtpPdfFileName, setDriverKtpPdfFileName] = useState('');
  const [driverKtpPdfUrl, setDriverKtpPdfUrl] = useState('');
  const [driverSimPdfFileName, setDriverSimPdfFileName] = useState('');
  const [driverSimPdfUrl, setDriverSimPdfUrl] = useState('');
  const [driverSelfieKtpPdfFileName, setDriverSelfieKtpPdfFileName] = useState('');
  const [driverSelfieKtpPdfUrl, setDriverSelfieKtpPdfUrl] = useState('');

  useEffect(() => {
    if (params.tab === 'kontrak') {
      setActiveTab('kontrak');
    } else if (params.tab === 'kendaraan') {
      setActiveTab('kendaraan');
    } else if (params.tab === 'driver') {
      setActiveTab('driver');
    }
  }, [params.tab]);

  // --- Handlers Data Profil & Legalitas ---
  const openEditProfile = () => {
    setDraftCompanyName(profile.companyName);
    setDraftRoleLabel(profile.roleLabel);
    setDraftPicName(profile.picName);
    setDraftAddress(profile.address);
    setDraftNpwp(profile.npwp);
    setDraftEmail(profile.email);
    setDraftPhone(profile.phone);
    setDraftLegalDocs(profile.legalDocuments.map((d) => ({ ...d })));
    setEditProfileModal(true);
  };

  const updateDraftLegalDoc = (id: string, patch: Partial<LegalDocumentItem>) => {
    setDraftLegalDocs((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  };

  const handleSaveProfile = () => {
    if (!draftCompanyName.trim() || !draftEmail.trim()) {
      Alert.alert('Validasi', 'Nama perusahaan dan email wajib diisi.');
      return;
    }
    setProfile({
      companyName: draftCompanyName.trim(),
      roleLabel: draftRoleLabel.trim() || 'Vendor Mitra XPDC',
      picName: draftPicName.trim() || '-',
      address: draftAddress.trim() || '-',
      npwp: draftNpwp.trim() || '-',
      email: draftEmail.trim(),
      phone: draftPhone.trim(),
      legalDocuments: draftLegalDocs.map((d) => ({
        ...d,
        docNumber: d.docNumber.trim() || '-',
        pdfFileName: d.pdfFileName.trim() || `${d.id}.pdf`,
        pdfUrl: d.pdfUrl?.trim() || undefined,
      })),
    });
    setEditProfileModal(false);
  };

  const handleOpenLegalPdf = (doc: LegalDocumentItem) => {
    const fileLabel = doc.pdfFileName || `${doc.id}.pdf`;
    if (doc.pdfUrl && doc.pdfUrl.trim().length > 0) {
      Alert.alert(
        `PDF ${doc.docLabel}`,
        `File: ${fileLabel}\nBuka atau unduh dokumen legalitas sekarang?`,
        [
          { text: 'Batal', style: 'cancel' },
          {
            text: 'Buka PDF',
            onPress: () => Linking.openURL(doc.pdfUrl!.trim()),
          },
        ]
      );
      return;
    }

    Alert.alert(
      `PDF ${doc.docLabel}`,
      `Nomor: ${doc.docNumber}\nFile: ${fileLabel}\n\nSiap dihubungkan dengan endpoint/API dokumen legalitas dari database tim IT XPDC.`
    );
  };

  // --- Handlers Kontrak FTL ---
  const toggleContractDetail = (id: string) => {
    setExpandedContractIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleDownloadOrOpenPdf = (item: ContractItem) => {
    const fileLabel = item.pdfFileName || `${item.contractNumber}.pdf`;
    if (item.pdfUrl && item.pdfUrl.trim().length > 0) {
      Alert.alert(
        'Dokumen PDF Kontrak',
        `File: ${fileLabel}\nBuka atau unduh surat kontrak sekarang?`,
        [
          { text: 'Batal', style: 'cancel' },
          {
            text: 'Buka PDF',
            onPress: () => Linking.openURL(item.pdfUrl!.trim()),
          },
        ]
      );
      return;
    }

    Alert.alert(
      'Dokumen PDF Kontrak',
      `No. Kontrak: ${item.contractNumber}\nFile: ${fileLabel}\n\nDokumen PDF siap dihubungkan dengan endpoint/penyimpanan database tim IT XPDC.`
    );
  };

  const filteredContracts = contracts.filter((c) => {
    const matchesStatus = contractFilter === 'Semua' || c.status === contractFilter;
    const matchesService =
      contractServiceFilter === 'Semua' || c.serviceType === contractServiceFilter;
    const q = contractSearch.toLowerCase();
    const matchesSearch =
      c.contractNumber.toLowerCase().includes(q) ||
      c.title.toLowerCase().includes(q) ||
      c.partnerName.toLowerCase().includes(q) ||
      c.serviceType.toLowerCase().includes(q) ||
      c.fleetUnit.toLowerCase().includes(q) ||
      c.routeArea.toLowerCase().includes(q) ||
      c.startDate.toLowerCase().includes(q) ||
      c.endDate.toLowerCase().includes(q);
    return matchesStatus && matchesService && matchesSearch;
  });

  // --- Handlers Data Kendaraan (tanpa Nama Armada) ---
  const toggleVehicleDetail = (id: string) => {
    setExpandedVehicleIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleDownloadVehicleDocPdf = (
    docLabel: 'KIR' | 'STNK',
    fileName: string,
    url?: string,
    plateNumber?: string
  ) => {
    const resolvedFile =
      fileName.trim() || `${docLabel}_${(plateNumber || 'KENDARAAN').replace(/\s+/g, '')}.pdf`;

    if (url && url.trim().length > 0) {
      Alert.alert(
        `Dokumen PDF ${docLabel}`,
        `File: ${resolvedFile}\nBuka atau unduh dokumen ${docLabel} sekarang?`,
        [
          { text: 'Batal', style: 'cancel' },
          {
            text: 'Buka PDF',
            onPress: () => Linking.openURL(url.trim()),
          },
        ]
      );
      return;
    }

    Alert.alert(
      `Dokumen PDF ${docLabel}`,
      `Nopol: ${plateNumber || '-'}\nFile: ${resolvedFile}\n\nSiap dihubungkan dengan endpoint/API dokumen ${docLabel} dari database tim IT.`
    );
  };

  const openCreateVehicle = () => {
    setEditingVehicleId(null);
    setVehicleTruckType('CDD BOX');
    setVehiclePlateNumber('');
    setVehicleKirNumber('');
    setVehicleStnkNumber('');
    setVehicleOdometer('');
    setVehicleUnits('');
    setVehicleStatus('Siap Operasional');
    setPhotoFront('');
    setPhotoBack('');
    setPhotoLeft('');
    setPhotoRight('');
    setPhotoKir('');
    setPhotoStnk('');
    setKirPdfFileName('Dokumen_KIR.pdf');
    setKirPdfUrl('');
    setStnkPdfFileName('Dokumen_STNK.pdf');
    setStnkPdfUrl('');
    setVehicleModalVisible(true);
  };

  const openEditVehicle = (item: VehicleItem) => {
    setEditingVehicleId(item.id);
    setVehicleTruckType(item.truckType);
    setVehiclePlateNumber(item.plateNumber);
    setVehicleKirNumber(item.kirNumber);
    setVehicleStnkNumber(item.stnkNumber);
    setVehicleOdometer(item.odometerKm);
    setVehicleUnits(String(item.unitCount));
    setVehicleStatus(item.status);
    setPhotoFront(item.photos.front);
    setPhotoBack(item.photos.back);
    setPhotoLeft(item.photos.left);
    setPhotoRight(item.photos.right);
    setPhotoKir(item.photos.kir);
    setPhotoStnk(item.photos.stnk);
    setKirPdfFileName(item.docsPdf.kirPdfFileName);
    setKirPdfUrl(item.docsPdf.kirPdfUrl || '');
    setStnkPdfFileName(item.docsPdf.stnkPdfFileName);
    setStnkPdfUrl(item.docsPdf.stnkPdfUrl || '');
    setVehicleModalVisible(true);
  };

  const handleSaveVehicle = () => {
    const parsedUnits = parseInt(vehicleUnits, 10);
    if (Number.isNaN(parsedUnits) || parsedUnits <= 0) {
      Alert.alert('Validasi', 'Jumlah unit (> 0) wajib diisi.');
      return;
    }
    if (!vehiclePlateNumber.trim()) {
      Alert.alert('Validasi', 'Nomor polisi (Nopol) wajib diisi.');
      return;
    }

    const cleanPlate = vehiclePlateNumber.trim().toUpperCase();
    const compactPlate = cleanPlate.replace(/[^a-zA-Z0-9]/g, '') || 'UNIT';

    const nextPhotos: VehiclePhotos = {
      front: photoFront.trim(),
      back: photoBack.trim(),
      left: photoLeft.trim(),
      right: photoRight.trim(),
      kir: photoKir.trim(),
      stnk: photoStnk.trim(),
    };

    const nextDocsPdf: VehicleDocsPdf = {
      kirPdfFileName: kirPdfFileName.trim() || `KIR_${compactPlate}.pdf`,
      kirPdfUrl: kirPdfUrl.trim() || undefined,
      stnkPdfFileName: stnkPdfFileName.trim() || `STNK_${compactPlate}.pdf`,
      stnkPdfUrl: stnkPdfUrl.trim() || undefined,
    };

    if (editingVehicleId) {
      setVehicles((prev) =>
        prev.map((v) =>
          v.id === editingVehicleId
            ? {
                ...v,
                truckType: vehicleTruckType,
                plateNumber: cleanPlate,
                kirNumber: vehicleKirNumber.trim() || '-',
                stnkNumber: vehicleStnkNumber.trim() || '-',
                odometerKm: vehicleOdometer.trim() || '0 km',
                unitCount: parsedUnits,
                status: vehicleStatus,
                photos: nextPhotos,
                docsPdf: nextDocsPdf,
              }
            : v
        )
      );
    } else {
      const newId = `veh-${Date.now()}`;
      setVehicles((prev) => [
        {
          id: newId,
          truckType: vehicleTruckType,
          plateNumber: cleanPlate,
          kirNumber: vehicleKirNumber.trim() || '-',
          stnkNumber: vehicleStnkNumber.trim() || '-',
          odometerKm: vehicleOdometer.trim() || '0 km',
          unitCount: parsedUnits,
          status: vehicleStatus,
          photos: nextPhotos,
          docsPdf: nextDocsPdf,
        },
        ...prev,
      ]);
      setExpandedVehicleIds((prev) => ({ ...prev, [newId]: true }));
    }
    setVehicleModalVisible(false);
  };

  const handleDeleteVehicle = (item: VehicleItem) => {
    Alert.alert('Hapus Armada', `Hapus kendaraan "${item.plateNumber}"?`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: () => setVehicles((prev) => prev.filter((v) => v.id !== item.id)),
      },
    ]);
  };

  const totalVehicleUnits = vehicles.reduce((acc, item) => acc + item.unitCount, 0);

  const filteredVehicles = vehicles.filter((v) => {
    const matchesStatus = vehicleFilter === 'Semua' || v.status === vehicleFilter;
    const matchesTruck = vehicleTruckFilter === 'Semua' || v.truckType === vehicleTruckFilter;
    const q = vehicleSearch.toLowerCase();
    const matchesSearch =
      v.truckType.toLowerCase().includes(q) ||
      v.plateNumber.toLowerCase().includes(q) ||
      v.kirNumber.toLowerCase().includes(q) ||
      v.stnkNumber.toLowerCase().includes(q) ||
      v.status.toLowerCase().includes(q);
    return matchesStatus && matchesTruck && matchesSearch;
  });

  // --- Handlers Driver ---
  const toggleDriverDetail = (id: string) => {
    setExpandedDriverIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleDownloadDriverDocPdf = (
    docLabel: 'KTP' | 'SIM' | 'Foto Diri Memegang KTP',
    fileName: string,
    url?: string,
    driverFullName?: string
  ) => {
    const slugName = (driverFullName || 'DRIVER').trim().replace(/\s+/g, '_');
    const docSlug = docLabel === 'Foto Diri Memegang KTP' ? 'Selfie_KTP' : docLabel;
    const resolvedFile = fileName.trim() || `${docSlug}_${slugName}.pdf`;

    if (url && url.trim().length > 0) {
      Alert.alert(
        `Dokumen PDF ${docLabel} Driver`,
        `Driver: ${driverFullName || '-'}\nFile: ${resolvedFile}\nBuka atau unduh dokumen ${docLabel} sekarang?`,
        [
          { text: 'Batal', style: 'cancel' },
          {
            text: 'Buka PDF',
            onPress: () => Linking.openURL(url.trim()),
          },
        ]
      );
      return;
    }

    Alert.alert(
      `Dokumen PDF ${docLabel} Driver`,
      `Driver: ${driverFullName || '-'}\nFile: ${resolvedFile}\n\nSiap dihubungkan dengan endpoint/API dokumen ${docLabel} driver dari database tim IT.`
    );
  };

  const openCreateDriver = () => {
    setEditingDriverId(null);
    setDriverName('');
    setDriverType(driverSubTab);
    setDriverNik('');
    setDriverPhone('');
    setDriverAreaOrRoute('');
    setDriverStatus('Aktif');
    setDriverSimNumber('');
    setDriverSimType(driverSubTab === 'lintas' ? 'SIM B2 Umum' : 'SIM B1 Umum');
    setDriverSimExpiry('');
    setDriverEmergencyName('');
    setDriverEmergencyPhone('');
    setDriverKtpPhoto('');
    setDriverSimPhoto('');
    setDriverSelfieKtpPhoto('');
    setDriverKtpPdfFileName('KTP_Driver.pdf');
    setDriverKtpPdfUrl('');
    setDriverSimPdfFileName('SIM_Driver.pdf');
    setDriverSimPdfUrl('');
    setDriverSelfieKtpPdfFileName('Selfie_KTP_Driver.pdf');
    setDriverSelfieKtpPdfUrl('');
    setDriverModalVisible(true);
  };

  const openEditDriver = (item: DriverItem) => {
    setEditingDriverId(item.id);
    setDriverName(item.name);
    setDriverType(item.type);
    setDriverNik(item.nik);
    setDriverPhone(item.phone);
    setDriverAreaOrRoute(item.areaOrRoute);
    setDriverStatus(item.status);
    setDriverSimNumber(item.simNumber);
    setDriverSimType(item.simType);
    setDriverSimExpiry(item.simExpiry);
    setDriverEmergencyName(item.emergencyContactName);
    setDriverEmergencyPhone(item.emergencyContactPhone);
    setDriverKtpPhoto(item.ktpPhoto);
    setDriverSimPhoto(item.simPhoto);
    setDriverSelfieKtpPhoto(item.selfieKtpPhoto || '');
    setDriverKtpPdfFileName(item.ktpPdfFileName);
    setDriverKtpPdfUrl(item.ktpPdfUrl || '');
    setDriverSimPdfFileName(item.simPdfFileName);
    setDriverSimPdfUrl(item.simPdfUrl || '');
    setDriverSelfieKtpPdfFileName(item.selfieKtpPdfFileName || 'Selfie_KTP_Driver.pdf');
    setDriverSelfieKtpPdfUrl(item.selfieKtpPdfUrl || '');
    setDriverModalVisible(true);
  };

  const handleSaveDriver = () => {
    if (!driverName.trim() || !driverPhone.trim()) {
      Alert.alert('Validasi', 'Nama driver dan nomor HP wajib diisi.');
      return;
    }

    const cleanName = driverName.trim();
    const slugName = cleanName.replace(/[^a-zA-Z0-9_-]/g, '_') || 'Driver';

    const payload: Omit<DriverItem, 'id'> = {
      name: cleanName,
      type: driverType,
      nik: driverNik.trim() || '-',
      phone: driverPhone.trim(),
      areaOrRoute:
        driverAreaOrRoute.trim() || (driverType === 'lintas' ? 'Jawa - Sumatra' : 'Jabodetabek'),
      status: driverStatus,
      simNumber: driverSimNumber.trim() || '-',
      simType: driverSimType,
      simExpiry: driverSimExpiry.trim() || '-',
      emergencyContactName: driverEmergencyName.trim() || '-',
      emergencyContactPhone: driverEmergencyPhone.trim() || '-',
      ktpPhoto: driverKtpPhoto.trim(),
      simPhoto: driverSimPhoto.trim(),
      selfieKtpPhoto: driverSelfieKtpPhoto.trim(),
      ktpPdfFileName: driverKtpPdfFileName.trim() || `KTP_${slugName}.pdf`,
      ktpPdfUrl: driverKtpPdfUrl.trim() || undefined,
      simPdfFileName: driverSimPdfFileName.trim() || `SIM_${slugName}.pdf`,
      simPdfUrl: driverSimPdfUrl.trim() || undefined,
      selfieKtpPdfFileName: driverSelfieKtpPdfFileName.trim() || `Selfie_KTP_${slugName}.pdf`,
      selfieKtpPdfUrl: driverSelfieKtpPdfUrl.trim() || undefined,
    };

    if (editingDriverId) {
      setDrivers((prev) =>
        prev.map((d) => (d.id === editingDriverId ? { ...payload, id: editingDriverId } : d))
      );
    } else {
      const newId = `drv-${Date.now()}`;
      setDrivers((prev) => [{ ...payload, id: newId }, ...prev]);
      setDriverSubTab(driverType);
      setExpandedDriverIds((prev) => ({ ...prev, [newId]: true }));
    }
    setDriverModalVisible(false);
  };

  const handleDeleteDriver = (item: DriverItem) => {
    Alert.alert('Hapus Driver', `Hapus data driver "${item.name}"?`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: () => setDrivers((prev) => prev.filter((d) => d.id !== item.id)),
      },
    ]);
  };

  const areaOptions = [
    'Semua',
    ...Array.from(
      new Set(drivers.filter((d) => d.type === driverSubTab).map((d) => d.areaOrRoute))
    ),
  ];

  const filteredDrivers = drivers.filter((d) => {
    const matchesSubTab = d.type === driverSubTab;
    const matchesArea = driverAreaFilter === 'Semua' || d.areaOrRoute === driverAreaFilter;
    const matchesStatus = driverStatusFilter === 'Semua' || d.status === driverStatusFilter;
    const q = driverSearch.toLowerCase();
    const matchesSearch =
      d.name.toLowerCase().includes(q) ||
      d.nik.toLowerCase().includes(q) ||
      d.phone.toLowerCase().includes(q) ||
      d.areaOrRoute.toLowerCase().includes(q) ||
      d.simNumber.toLowerCase().includes(q) ||
      d.simType.toLowerCase().includes(q) ||
      d.status.toLowerCase().includes(q);
    return matchesSubTab && matchesArea && matchesStatus && matchesSearch;
  });

  const renderPhotoSlot = (label: string, uri: string) => {
    const hasValidImage = isRenderableImageUri(uri);
    return (
      <View key={label} style={styles.photoSlotCard}>
        <Text style={styles.photoSlotLabel}>{label}</Text>
        {hasValidImage ? (
          <Image source={{ uri }} style={styles.photoPreviewImage} resizeMode="cover" />
        ) : (
          <View style={styles.photoPlaceholderBox}>
            <MaterialCommunityIcons name="camera-outline" size={20} color="#0066FF" />
            <Text style={styles.photoPlaceholderText}>{uri ? uri : 'Siap URL/Foto API'}</Text>
          </View>
        )}
      </View>
    );
  };

  const renderDriverUploadField = (
    label: string,
    value: string,
    onChange: (val: string) => void
  ) => {
    const hasImage = isRenderableImageUri(value);
    return (
      <View style={styles.legalDocCard}>
        <Text style={styles.fieldLabel}>{label}</Text>

        <View style={styles.docPdfRow}>
          <TouchableOpacity
            style={styles.docPdfButton}
            onPress={() => pickImageFromDevice(label, onChange, false)}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons name="cloud-upload-outline" size={15} color="#0066FF" />
            <Text style={styles.docPdfButtonText}>Upload Foto</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.detailToggleButton}
            onPress={() => pickImageFromDevice(label, onChange, true)}
            activeOpacity={0.8}
          >
            <Text style={styles.detailToggleText}>Kamera</Text>
          </TouchableOpacity>
        </View>

        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder={`URL / path foto ${label} (opsional)`}
          style={styles.searchInputBox}
        />

        {hasImage && (
          <Image source={{ uri: value }} style={styles.photoPreviewImage} resizeMode="cover" />
        )}
      </View>
    );
  };

  return (
    <ImageBackground
      source={require('../../../assets/images/main-bg.png')}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Tab Menu Atas */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.topTabsContainer}
        >
          <TouchableOpacity
            style={activeTab === 'profile' ? styles.tabButtonActive : styles.tabButtonInactive}
            onPress={() => setActiveTab('profile')}
          >
            <Text style={activeTab === 'profile' ? styles.tabTextActive : styles.tabTextInactive}>
              Profil
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={activeTab === 'kontrak' ? styles.tabButtonActive : styles.tabButtonInactive}
            onPress={() => setActiveTab('kontrak')}
          >
            <Text style={activeTab === 'kontrak' ? styles.tabTextActive : styles.tabTextInactive}>
              Kontrak FTL
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={activeTab === 'kendaraan' ? styles.tabButtonActive : styles.tabButtonInactive}
            onPress={() => setActiveTab('kendaraan')}
          >
            <Text style={activeTab === 'kendaraan' ? styles.tabTextActive : styles.tabTextInactive}>
              Kendaraan ({totalVehicleUnits})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={activeTab === 'driver' ? styles.tabButtonActive : styles.tabButtonInactive}
            onPress={() => setActiveTab('driver')}
          >
            <Text style={activeTab === 'driver' ? styles.tabTextActive : styles.tabTextInactive}>
              Driver ({drivers.length})
            </Text>
          </TouchableOpacity>
        </ScrollView>

        {/* TAB 1: PROFIL & LEGALITAS */}
        {activeTab === 'profile' && (
          <View style={styles.profileCard}>
            <View style={styles.profileHeaderBox}>
              <View style={styles.avatarContainer}>
                <MaterialCommunityIcons name="office-building" size={32} color="#FFF" />
              </View>
              <View style={styles.profileInfo}>
                <Text style={styles.companyName}>{profile.companyName}</Text>
                <Text style={styles.companyRole}>{profile.roleLabel}</Text>
              </View>
              <TouchableOpacity style={styles.addButton} onPress={openEditProfile}>
                <Text style={styles.addButtonText}>Edit Profil</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.infoItemRow}>
              <View style={styles.iconBox}>
                <MaterialCommunityIcons name="account-tie" size={20} color="#0066FF" />
              </View>
              <View style={styles.infoTextBox}>
                <Text style={styles.infoLabel}>Penanggung Jawab (PIC)</Text>
                <Text style={styles.infoValue}>{profile.picName}</Text>
              </View>
            </View>

            <View style={styles.infoItemRow}>
              <View style={styles.iconBox}>
                <MaterialCommunityIcons name="map-marker" size={20} color="#0066FF" />
              </View>
              <View style={styles.infoTextBox}>
                <Text style={styles.infoLabel}>Alamat Kantor / Operasional</Text>
                <Text style={styles.infoValue}>{profile.address}</Text>
              </View>
            </View>

            <View style={styles.infoItemRow}>
              <View style={styles.iconBox}>
                <MaterialCommunityIcons name="card-account-details" size={20} color="#0066FF" />
              </View>
              <View style={styles.infoTextBox}>
                <Text style={styles.infoLabel}>NPWP Perusahaan</Text>
                <Text style={styles.infoValue}>{profile.npwp}</Text>
              </View>
            </View>

            <View style={styles.infoItemRow}>
              <View style={styles.iconBox}>
                <MaterialCommunityIcons name="email-outline" size={20} color="#0066FF" />
              </View>
              <View style={styles.infoTextBox}>
                <Text style={styles.infoLabel}>Email Resmi</Text>
                <Text style={styles.infoValue}>{profile.email}</Text>
              </View>
            </View>

            <View style={styles.infoItemRowLast}>
              <View style={styles.iconBox}>
                <MaterialCommunityIcons name="phone-outline" size={20} color="#0066FF" />
              </View>
              <View style={styles.infoTextBox}>
                <Text style={styles.infoLabel}>Nomor Telepon / WhatsApp</Text>
                <Text style={styles.infoValue}>{profile.phone}</Text>
              </View>
            </View>

            <View style={styles.legalSectionBox}>
              <Text style={styles.legalSectionTitle}>Dokumen Legalitas Perusahaan (PDF)</Text>
              {profile.legalDocuments.map((doc) => (
                <View key={doc.id} style={styles.legalDocCard}>
                  <View style={styles.legalDocHeaderRow}>
                    <Text style={styles.legalDocName}>{doc.docLabel}</Text>
                    <Text style={styles.legalDocStatus}>{doc.status}</Text>
                  </View>
                  <Text style={styles.legalDocNumber}>No: {doc.docNumber}</Text>
                  <Text style={styles.contractSubtitle}>File: {doc.pdfFileName}</Text>
                  <TouchableOpacity
                    style={styles.docPdfButton}
                    onPress={() => handleOpenLegalPdf(doc)}
                  >
                    <MaterialCommunityIcons name="file-pdf-box" size={16} color="#0066FF" />
                    <Text style={styles.docPdfButtonText}>PDF {doc.docLabel}</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* TAB 2: KONTRAK FTL */}
        {activeTab === 'kontrak' && (
          <View style={styles.profileCard}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.cardTitle}>Kontrak Kerja Sama FTL</Text>
            </View>

            <TextInput
              value={contractSearch}
              onChangeText={setContractSearch}
              placeholder="Cari nomor kontrak, jenis FTL, rute, atau tanggal..."
              style={styles.searchInputBox}
            />

            <View style={styles.subTabContainer}>
              {(['Semua', 'Aktif', 'Berakhir'] as const).map((status) => (
                <TouchableOpacity
                  key={status}
                  style={contractFilter === status ? styles.subTabActive : styles.subTabInactive}
                  onPress={() => setContractFilter(status)}
                >
                  <Text
                    style={
                      contractFilter === status ? styles.subTabTextActive : styles.subTabTextInactive
                    }
                  >
                    {status}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterChipScroll}
            >
              {(['Semua', ...SERVICE_OPTIONS] as const).map((svc) => (
                <TouchableOpacity
                  key={svc}
                  style={
                    contractServiceFilter === svc ? styles.optionChipActive : styles.optionChipInactive
                  }
                  onPress={() => setContractServiceFilter(svc)}
                >
                  <Text
                    style={
                      contractServiceFilter === svc
                        ? styles.subTabTextActive
                        : styles.subTabTextInactive
                    }
                  >
                    {svc}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.listStack}>
              {filteredContracts.map((item) => {
                const isExpanded = !!expandedContractIds[item.id];
                return (
                  <View key={item.id} style={styles.contractCardBox}>
                    <View style={styles.contractTopRow}>
                      <View style={styles.contractIconBox}>
                        <MaterialCommunityIcons name="file-document-outline" size={22} color="#0066FF" />
                      </View>
                      <View style={styles.profileInfo}>
                        <Text style={styles.contractTitle}>{item.title}</Text>
                        <Text style={styles.contractSubtitle}>
                          {item.contractNumber} • {item.serviceType} • {item.status}
                        </Text>
                        <Text style={styles.contractSubtitle}>
                          Periode: {item.startDate} s/d {item.endDate}
                        </Text>
                      </View>
                    </View>

                    {isExpanded && (
                      <View style={styles.contractDetailBox}>
                        <Text style={styles.contractDetailText}>Mitra: {item.partnerName}</Text>
                        <Text style={styles.contractDetailText}>
                          Jenis Kontrak: {item.serviceType}
                        </Text>
                        <Text style={styles.contractDetailText}>Unit Armada: {item.fleetUnit}</Text>
                        <Text style={styles.contractDetailText}>Area Rute: {item.routeArea}</Text>
                        <Text style={styles.contractDetailText}>Catatan: {item.notes}</Text>
                      </View>
                    )}

                    <View style={styles.contractActionsRow}>
                      <TouchableOpacity
                        style={styles.pdfButton}
                        onPress={() => handleDownloadOrOpenPdf(item)}
                      >
                        <MaterialCommunityIcons name="file-pdf-box" size={16} color="#FFF" />
                        <Text style={styles.pdfButtonText}>PDF Kontrak</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.detailToggleButton}
                        onPress={() => toggleContractDetail(item.id)}
                      >
                        <Text style={styles.detailToggleText}>
                          {isExpanded ? 'Sembunyikan Detail' : 'Lihat Detail'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })}

              {filteredContracts.length === 0 && (
                <View style={styles.emptyStateBox}>
                  <Text style={styles.emptyStateText}>Tidak ada kontrak FTL yang cocok.</Text>
                </View>
              )}
            </View>
          </View>
        )}

        {/* TAB 3: DATA KENDARAAN (TANPA NAMA ARMADA) */}
        {activeTab === 'kendaraan' && (
          <View style={styles.profileCard}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.cardTitle}>Data Kendaraan ({totalVehicleUnits} Unit)</Text>
              <TouchableOpacity style={styles.addButton} onPress={openCreateVehicle}>
                <Text style={styles.addButtonText}>+ Tambah</Text>
              </TouchableOpacity>
            </View>

            <TextInput
              value={vehicleSearch}
              onChangeText={setVehicleSearch}
              placeholder="Cari nopol, tipe truk, no. KIR, STNK, atau status..."
              style={styles.searchInputBox}
            />

            <View style={styles.subTabContainer}>
              {(['Semua', 'Siap Operasional', 'Beroperasi di Jalan'] as const).map((st) => (
                <TouchableOpacity
                  key={st}
                  style={vehicleFilter === st ? styles.subTabActive : styles.subTabInactive}
                  onPress={() => setVehicleFilter(st)}
                >
                  <Text
                    style={vehicleFilter === st ? styles.subTabTextActive : styles.subTabTextInactive}
                  >
                    {st}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterChipScroll}
            >
              {(['Semua', ...FLEET_UNIT_OPTIONS] as const).map((tr) => (
                <TouchableOpacity
                  key={tr}
                  style={vehicleTruckFilter === tr ? styles.optionChipActive : styles.optionChipInactive}
                  onPress={() => setVehicleTruckFilter(tr)}
                >
                  <Text
                    style={
                      vehicleTruckFilter === tr ? styles.subTabTextActive : styles.subTabTextInactive
                    }
                  >
                    {tr}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.listStack}>
              {filteredVehicles.map((item) => {
                const isExpanded = !!expandedVehicleIds[item.id];
                return (
                  <View key={item.id} style={styles.contractCardBox}>
                    <View style={styles.contractTopRow}>
                      <View style={styles.vehicleIconBox}>
                        <MaterialCommunityIcons name="truck-outline" size={22} color="#D97706" />
                      </View>
                      <View style={styles.profileInfo}>
                        <Text style={styles.contractTitle}>
                          {item.plateNumber} • {item.truckType}
                        </Text>
                        <Text style={styles.contractSubtitle}>
                          ({item.unitCount} Unit) • {item.status}
                        </Text>
                        <Text style={styles.contractSubtitle}>
                          KIR: {item.kirNumber} | STNK: {item.stnkNumber} | KM: {item.odometerKm}
                        </Text>
                      </View>
                      <TouchableOpacity
                        style={styles.actionIconBtn}
                        onPress={() => openEditVehicle(item)}
                      >
                        <MaterialCommunityIcons name="pencil-outline" size={18} color="#0066FF" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.actionIconBtn}
                        onPress={() => handleDeleteVehicle(item)}
                      >
                        <MaterialCommunityIcons name="trash-can-outline" size={18} color="#DC2626" />
                      </TouchableOpacity>
                    </View>

                    {isExpanded && (
                      <View style={styles.contractDetailBox}>
                        <Text style={styles.contractDetailText}>
                          Tipe Kendaraan: {item.truckType}
                        </Text>
                        <Text style={styles.contractDetailText}>
                          Nomor Polisi: {item.plateNumber}
                        </Text>
                        <Text style={styles.contractDetailText}>No. KIR: {item.kirNumber}</Text>
                        <Text style={styles.contractDetailText}>No. STNK: {item.stnkNumber}</Text>
                        <Text style={styles.contractDetailText}>Odometer: {item.odometerKm}</Text>

                        <View style={styles.docPdfRow}>
                          <TouchableOpacity
                            style={styles.docPdfButton}
                            onPress={() =>
                              handleDownloadVehicleDocPdf(
                                'KIR',
                                item.docsPdf.kirPdfFileName,
                                item.docsPdf.kirPdfUrl,
                                item.plateNumber
                              )
                            }
                          >
                            <MaterialCommunityIcons name="file-pdf-box" size={16} color="#0066FF" />
                            <Text style={styles.docPdfButtonText}>PDF KIR</Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={styles.docPdfButton}
                            onPress={() =>
                              handleDownloadVehicleDocPdf(
                                'STNK',
                                item.docsPdf.stnkPdfFileName,
                                item.docsPdf.stnkPdfUrl,
                                item.plateNumber
                              )
                            }
                          >
                            <MaterialCommunityIcons name="file-pdf-box" size={16} color="#0066FF" />
                            <Text style={styles.docPdfButtonText}>PDF STNK</Text>
                          </TouchableOpacity>
                        </View>

                        <View style={styles.photoGridRow}>
                          {renderPhotoSlot('Tampak Depan', item.photos.front)}
                          {renderPhotoSlot('Tampak Belakang', item.photos.back)}
                          {renderPhotoSlot('Tampak Samping Kiri', item.photos.left)}
                          {renderPhotoSlot('Tampak Samping Kanan', item.photos.right)}
                          {renderPhotoSlot('Foto KIR', item.photos.kir)}
                          {renderPhotoSlot('Foto STNK', item.photos.stnk)}
                        </View>
                      </View>
                    )}

                    <TouchableOpacity
                      style={styles.detailToggleButton}
                      onPress={() => toggleVehicleDetail(item.id)}
                    >
                      <Text style={styles.detailToggleText}>
                        {isExpanded ? 'Sembunyikan Dokumen & Foto' : 'Lihat Dokumen (KIR/STNK) & Foto'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              })}

              {filteredVehicles.length === 0 && (
                <View style={styles.emptyStateBox}>
                  <Text style={styles.emptyStateText}>Belum ada data kendaraan yang sesuai.</Text>
                </View>
              )}
            </View>
          </View>
        )}

        {/* TAB 4: DATA DRIVER */}
        {activeTab === 'driver' && (
          <View style={styles.profileCard}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.cardTitle}>Data Driver ({filteredDrivers.length})</Text>
              <TouchableOpacity style={styles.addButton} onPress={openCreateDriver}>
                <Text style={styles.addButtonText}>+ Tambah</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.subTabContainer}>
              <TouchableOpacity
                style={driverSubTab === 'lintas' ? styles.subTabActive : styles.subTabInactive}
                onPress={() => {
                  setDriverSubTab('lintas');
                  setDriverAreaFilter('Semua');
                }}
              >
                <Text
                  style={
                    driverSubTab === 'lintas' ? styles.subTabTextActive : styles.subTabTextInactive
                  }
                >
                  Driver Lintas
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={driverSubTab === 'intercity' ? styles.subTabActive : styles.subTabInactive}
                onPress={() => {
                  setDriverSubTab('intercity');
                  setDriverAreaFilter('Semua');
                }}
              >
                <Text
                  style={
                    driverSubTab === 'intercity'
                      ? styles.subTabTextActive
                      : styles.subTabTextInactive
                  }
                >
                  Intercity
                </Text>
              </TouchableOpacity>
            </View>

            <TextInput
              value={driverSearch}
              onChangeText={setDriverSearch}
              placeholder="Cari nama, NIK, no. HP, rute/area, SIM, atau status..."
              style={styles.searchInputBox}
            />

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterChipScroll}
            >
              {areaOptions.map((area) => (
                <TouchableOpacity
                  key={area}
                  style={
                    driverAreaFilter === area ? styles.optionChipActive : styles.optionChipInactive
                  }
                  onPress={() => setDriverAreaFilter(area)}
                >
                  <Text
                    style={
                      driverAreaFilter === area ? styles.subTabTextActive : styles.subTabTextInactive
                    }
                  >
                    {area}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterChipScroll}
            >
              {DRIVER_STATUS_OPTIONS.map((st) => (
                <TouchableOpacity
                  key={st}
                  style={
                    driverStatusFilter === st ? styles.optionChipActive : styles.optionChipInactive
                  }
                  onPress={() => setDriverStatusFilter(st)}
                >
                  <Text
                    style={
                      driverStatusFilter === st ? styles.subTabTextActive : styles.subTabTextInactive
                    }
                  >
                    {st}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.listStack}>
              {filteredDrivers.map((item) => {
                const isExpanded = !!expandedDriverIds[item.id];
                return (
                  <View key={item.id} style={styles.contractCardBox}>
                    <View style={styles.contractTopRow}>
                      <View style={styles.contractIconBox}>
                        <MaterialCommunityIcons name="account-badge" size={22} color="#0066FF" />
                      </View>
                      <View style={styles.profileInfo}>
                        <Text style={styles.contractTitle}>{item.name}</Text>
                        <Text style={styles.contractSubtitle}>
                          {item.type === 'lintas' ? 'Driver Lintas' : 'Intercity'} • {item.areaOrRoute}{' '}
                          • {item.status}
                        </Text>
                        <Text style={styles.contractSubtitle}>
                          HP: {item.phone} • {item.simType} ({item.simNumber})
                        </Text>
                      </View>
                      <TouchableOpacity
                        style={styles.actionIconBtn}
                        onPress={() => openEditDriver(item)}
                      >
                        <MaterialCommunityIcons name="pencil-outline" size={18} color="#0066FF" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.actionIconBtn}
                        onPress={() => handleDeleteDriver(item)}
                      >
                        <MaterialCommunityIcons name="trash-can-outline" size={18} color="#DC2626" />
                      </TouchableOpacity>
                    </View>

                    {isExpanded && (
                      <View style={styles.contractDetailBox}>
                        <Text style={styles.contractDetailText}>NIK (KTP): {item.nik}</Text>
                        <Text style={styles.contractDetailText}>
                          Masa Berlaku SIM: {item.simExpiry}
                        </Text>
                        <Text style={styles.contractDetailText}>
                          Kontak Darurat: {item.emergencyContactName} ({item.emergencyContactPhone})
                        </Text>

                        <View style={styles.docPdfRow}>
                          <TouchableOpacity
                            style={styles.docPdfButton}
                            onPress={() =>
                              handleDownloadDriverDocPdf(
                                'KTP',
                                item.ktpPdfFileName,
                                item.ktpPdfUrl,
                                item.name
                              )
                            }
                          >
                            <MaterialCommunityIcons name="file-pdf-box" size={16} color="#0066FF" />
                            <Text style={styles.docPdfButtonText}>PDF KTP</Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={styles.docPdfButton}
                            onPress={() =>
                              handleDownloadDriverDocPdf(
                                'SIM',
                                item.simPdfFileName,
                                item.simPdfUrl,
                                item.name
                              )
                            }
                          >
                            <MaterialCommunityIcons name="file-pdf-box" size={16} color="#0066FF" />
                            <Text style={styles.docPdfButtonText}>PDF SIM</Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={styles.docPdfButton}
                            onPress={() =>
                              handleDownloadDriverDocPdf(
                                'Foto Diri Memegang KTP',
                                item.selfieKtpPdfFileName,
                                item.selfieKtpPdfUrl,
                                item.name
                              )
                            }
                          >
                            <MaterialCommunityIcons name="file-pdf-box" size={16} color="#0066FF" />
                            <Text style={styles.docPdfButtonText}>PDF Selfie KTP</Text>
                          </TouchableOpacity>
                        </View>

                        <View style={styles.photoGridRow}>
                          {renderPhotoSlot('Foto KTP', item.ktpPhoto)}
                          {renderPhotoSlot('Foto SIM', item.simPhoto)}
                          {renderPhotoSlot('Foto Diri Memegang KTP', item.selfieKtpPhoto)}
                        </View>
                      </View>
                    )}

                    <TouchableOpacity
                      style={styles.detailToggleButton}
                      onPress={() => toggleDriverDetail(item.id)}
                    >
                      <Text style={styles.detailToggleText}>
                        {isExpanded ? 'Sembunyikan Detail KTP & SIM' : 'Detail KTP & SIM'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              })}

              {filteredDrivers.length === 0 && (
                <View style={styles.emptyStateBox}>
                  <Text style={styles.emptyStateText}>
                    Belum ada data driver pada kategori ini.
                  </Text>
                </View>
              )}
            </View>
          </View>
        )}
      </ScrollView>

      {/* MODAL EDIT PROFIL & LEGALITAS */}
      <Modal visible={editProfileModal} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>Edit Profil & Dokumen Legalitas</Text>

              <Text style={styles.fieldLabel}>Nama Perusahaan</Text>
              <TextInput
                value={draftCompanyName}
                onChangeText={setDraftCompanyName}
                style={styles.searchInputBox}
              />

              <Text style={styles.fieldLabel}>Label Peran</Text>
              <TextInput
                value={draftRoleLabel}
                onChangeText={setDraftRoleLabel}
                style={styles.searchInputBox}
              />

              <Text style={styles.fieldLabel}>Penanggung Jawab (PIC)</Text>
              <TextInput
                value={draftPicName}
                onChangeText={setDraftPicName}
                style={styles.searchInputBox}
              />

              <Text style={styles.fieldLabel}>Alamat</Text>
              <TextInput
                value={draftAddress}
                onChangeText={setDraftAddress}
                style={styles.searchInputBox}
              />

              <Text style={styles.fieldLabel}>NPWP</Text>
              <TextInput
                value={draftNpwp}
                onChangeText={setDraftNpwp}
                style={styles.searchInputBox}
              />

              <Text style={styles.fieldLabel}>Email</Text>
              <TextInput
                value={draftEmail}
                onChangeText={setDraftEmail}
                style={styles.searchInputBox}
              />

              <Text style={styles.fieldLabel}>Nomor Telepon</Text>
              <TextInput
                value={draftPhone}
                onChangeText={setDraftPhone}
                style={styles.searchInputBox}
              />

              <Text style={styles.legalSectionTitle}>Dokumen Legalitas PDF</Text>
              {draftLegalDocs.map((doc) => (
                <View key={doc.id} style={styles.legalDocCard}>
                  <Text style={styles.fieldLabel}>{doc.docLabel}</Text>
                  <TextInput
                    value={doc.docNumber}
                    onChangeText={(val) => updateDraftLegalDoc(doc.id, { docNumber: val })}
                    placeholder="Nomor Dokumen"
                    style={styles.searchInputBox}
                  />
                  <TextInput
                    value={doc.pdfFileName}
                    onChangeText={(val) => updateDraftLegalDoc(doc.id, { pdfFileName: val })}
                    placeholder="Nama File PDF (mis. NIB.pdf)"
                    style={styles.searchInputBox}
                  />
                  <TextInput
                    value={doc.pdfUrl || ''}
                    onChangeText={(val) => updateDraftLegalDoc(doc.id, { pdfUrl: val })}
                    placeholder="URL PDF (https://...)"
                    style={styles.searchInputBox}
                  />
                </View>
              ))}

              <View style={styles.modalActionsRow}>
                <TouchableOpacity
                  style={styles.detailToggleButton}
                  onPress={() => setEditProfileModal(false)}
                >
                  <Text style={styles.detailToggleText}>Batal</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.pdfButton} onPress={handleSaveProfile}>
                  <Text style={styles.pdfButtonText}>Simpan</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* MODAL TAMBAH / EDIT KENDARAAN (TANPA FIELD NAMA ARMADA) */}
      <Modal visible={vehicleModalVisible} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>
                {editingVehicleId ? 'Edit Data Kendaraan' : 'Tambah Data Kendaraan'}
              </Text>

              <Text style={styles.fieldLabel}>Tipe Kendaraan</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterChipScroll}
              >
                {FLEET_UNIT_OPTIONS.map((tr) => (
                  <TouchableOpacity
                    key={tr}
                    style={
                      vehicleTruckType === tr ? styles.optionChipActive : styles.optionChipInactive
                    }
                    onPress={() => setVehicleTruckType(tr)}
                  >
                    <Text
                      style={
                        vehicleTruckType === tr ? styles.subTabTextActive : styles.subTabTextInactive
                      }
                    >
                      {tr}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.fieldLabel}>Nomor Polisi (Nopol)</Text>
              <TextInput
                value={vehiclePlateNumber}
                onChangeText={setVehiclePlateNumber}
                placeholder="Contoh: B 9120 KXP"
                style={styles.searchInputBox}
              />

              <Text style={styles.fieldLabel}>Jumlah Unit</Text>
              <TextInput
                value={vehicleUnits}
                onChangeText={setVehicleUnits}
                placeholder="Contoh: 1"
                keyboardType="numeric"
                style={styles.searchInputBox}
              />

              <Text style={styles.fieldLabel}>Nomor KIR</Text>
              <TextInput
                value={vehicleKirNumber}
                onChangeText={setVehicleKirNumber}
                placeholder="Contoh: KIR-JKT-88210"
                style={styles.searchInputBox}
              />

              <Text style={styles.fieldLabel}>Nomor STNK</Text>
              <TextInput
                value={vehicleStnkNumber}
                onChangeText={setVehicleStnkNumber}
                placeholder="Contoh: STNK-449102-A"
                style={styles.searchInputBox}
              />

              <Text style={styles.fieldLabel}>Odometer</Text>
              <TextInput
                value={vehicleOdometer}
                onChangeText={setVehicleOdometer}
                placeholder="Contoh: 48.250 km"
                style={styles.searchInputBox}
              />

              <Text style={styles.fieldLabel}>Status Operasional</Text>
              <View style={styles.subTabContainer}>
                {(['Siap Operasional', 'Beroperasi di Jalan'] as const).map((st) => (
                  <TouchableOpacity
                    key={st}
                    style={vehicleStatus === st ? styles.subTabActive : styles.subTabInactive}
                    onPress={() => setVehicleStatus(st)}
                  >
                    <Text
                      style={
                        vehicleStatus === st ? styles.subTabTextActive : styles.subTabTextInactive
                      }
                    >
                      {st}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.fieldLabel}>Nama & URL PDF KIR</Text>
              <TextInput
                value={kirPdfFileName}
                onChangeText={setKirPdfFileName}
                placeholder="Nama file PDF KIR (mis. KIR_B9120KXP.pdf)"
                style={styles.searchInputBox}
              />
              <TextInput
                value={kirPdfUrl}
                onChangeText={setKirPdfUrl}
                placeholder="URL PDF KIR (https://...)"
                style={styles.searchInputBox}
              />

              <Text style={styles.fieldLabel}>Nama & URL PDF STNK</Text>
              <TextInput
                value={stnkPdfFileName}
                onChangeText={setStnkPdfFileName}
                placeholder="Nama file PDF STNK (mis. STNK_B9120KXP.pdf)"
                style={styles.searchInputBox}
              />
              <TextInput
                value={stnkPdfUrl}
                onChangeText={setStnkPdfUrl}
                placeholder="URL PDF STNK (https://...)"
                style={styles.searchInputBox}
              />

              {renderDriverUploadField('Foto Tampak Depan', photoFront, setPhotoFront)}
              {renderDriverUploadField('Foto Tampak Belakang', photoBack, setPhotoBack)}
              {renderDriverUploadField('Foto Tampak Samping Kiri', photoLeft, setPhotoLeft)}
              {renderDriverUploadField('Foto Tampak Samping Kanan', photoRight, setPhotoRight)}
              {renderDriverUploadField('Foto KIR', photoKir, setPhotoKir)}
              {renderDriverUploadField('Foto STNK', photoStnk, setPhotoStnk)}

              <View style={styles.modalActionsRow}>
                <TouchableOpacity
                  style={styles.detailToggleButton}
                  onPress={() => setVehicleModalVisible(false)}
                >
                  <Text style={styles.detailToggleText}>Batal</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.pdfButton} onPress={handleSaveVehicle}>
                  <Text style={styles.pdfButtonText}>Simpan</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* MODAL TAMBAH / EDIT DRIVER */}
      <Modal visible={driverModalVisible} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>
                {editingDriverId ? 'Edit Data Driver' : 'Tambah Data Driver'}
              </Text>

              <Text style={styles.fieldLabel}>Kategori Driver</Text>
              <View style={styles.subTabContainer}>
                {(['lintas', 'intercity'] as const).map((t) => (
                  <TouchableOpacity
                    key={t}
                    style={driverType === t ? styles.subTabActive : styles.subTabInactive}
                    onPress={() => setDriverType(t)}
                  >
                    <Text
                      style={driverType === t ? styles.subTabTextActive : styles.subTabTextInactive}
                    >
                      {t === 'lintas' ? 'Driver Lintas' : 'Intercity'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.fieldLabel}>Nama Driver</Text>
              <TextInput
                value={driverName}
                onChangeText={setDriverName}
                placeholder="Nama lengkap driver"
                style={styles.searchInputBox}
              />

              <Text style={styles.fieldLabel}>NIK (KTP)</Text>
              <TextInput
                value={driverNik}
                onChangeText={setDriverNik}
                placeholder="16 digit NIK KTP"
                keyboardType="numeric"
                style={styles.searchInputBox}
              />

              <Text style={styles.fieldLabel}>Nomor HP Driver</Text>
              <TextInput
                value={driverPhone}
                onChangeText={setDriverPhone}
                placeholder="08xxxxxxxxxx"
                keyboardType="phone-pad"
                style={styles.searchInputBox}
              />

              <Text style={styles.fieldLabel}>Rute / Area Operasional</Text>
              <TextInput
                value={driverAreaOrRoute}
                onChangeText={setDriverAreaOrRoute}
                placeholder="Contoh: Jawa - Sumatra / Jabodetabek"
                style={styles.searchInputBox}
              />

              <Text style={styles.fieldLabel}>Status Driver</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterChipScroll}
              >
                {(['Aktif', 'Bertugas', 'Nonaktif'] as const).map((st) => (
                  <TouchableOpacity
                    key={st}
                    style={driverStatus === st ? styles.optionChipActive : styles.optionChipInactive}
                    onPress={() => setDriverStatus(st)}
                  >
                    <Text
                      style={
                        driverStatus === st ? styles.subTabTextActive : styles.subTabTextInactive
                      }
                    >
                      {st}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.fieldLabel}>Jenis SIM</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterChipScroll}
              >
                {SIM_TYPE_OPTIONS.map((sim) => (
                  <TouchableOpacity
                    key={sim}
                    style={driverSimType === sim ? styles.optionChipActive : styles.optionChipInactive}
                    onPress={() => setDriverSimType(sim)}
                  >
                    <Text
                      style={
                        driverSimType === sim ? styles.subTabTextActive : styles.subTabTextInactive
                      }
                    >
                      {sim}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.fieldLabel}>Nomor SIM</Text>
              <TextInput
                value={driverSimNumber}
                onChangeText={setDriverSimNumber}
                placeholder="Nomor SIM"
                style={styles.searchInputBox}
              />

              <Text style={styles.fieldLabel}>Masa Berlaku SIM</Text>
              <TextInput
                value={driverSimExpiry}
                onChangeText={setDriverSimExpiry}
                placeholder="Contoh: 12 Agu 2028"
                style={styles.searchInputBox}
              />

              <Text style={styles.fieldLabel}>Nama Kontak Darurat</Text>
              <TextInput
                value={driverEmergencyName}
                onChangeText={setDriverEmergencyName}
                placeholder="Nama keluarga / kontak darurat"
                style={styles.searchInputBox}
              />

              <Text style={styles.fieldLabel}>Nomor Kontak Darurat</Text>
              <TextInput
                value={driverEmergencyPhone}
                onChangeText={setDriverEmergencyPhone}
                placeholder="08xxxxxxxxxx"
                keyboardType="phone-pad"
                style={styles.searchInputBox}
              />

              {renderDriverUploadField('Foto KTP', driverKtpPhoto, setDriverKtpPhoto)}
              <View style={styles.legalDocCard}>
                <Text style={styles.fieldLabel}>Nama & URL PDF KTP</Text>
                <TextInput
                  value={driverKtpPdfFileName}
                  onChangeText={setDriverKtpPdfFileName}
                  placeholder="Nama file PDF KTP (mis. KTP_Driver.pdf)"
                  style={styles.searchInputBox}
                />
                <TextInput
                  value={driverKtpPdfUrl}
                  onChangeText={setDriverKtpPdfUrl}
                  placeholder="URL PDF KTP (https://...)"
                  style={styles.searchInputBox}
                />
              </View>

              {renderDriverUploadField('Foto SIM', driverSimPhoto, setDriverSimPhoto)}
              <View style={styles.legalDocCard}>
                <Text style={styles.fieldLabel}>Nama & URL PDF SIM</Text>
                <TextInput
                  value={driverSimPdfFileName}
                  onChangeText={setDriverSimPdfFileName}
                  placeholder="Nama file PDF SIM (mis. SIM_Driver.pdf)"
                  style={styles.searchInputBox}
                />
                <TextInput
                  value={driverSimPdfUrl}
                  onChangeText={setDriverSimPdfUrl}
                  placeholder="URL PDF SIM (https://...)"
                  style={styles.searchInputBox}
                />
              </View>

              {renderDriverUploadField(
                'Foto Diri Memegang KTP',
                driverSelfieKtpPhoto,
                setDriverSelfieKtpPhoto
              )}
              <View style={styles.legalDocCard}>
                <Text style={styles.fieldLabel}>Nama & URL PDF Foto Diri Memegang KTP</Text>
                <TextInput
                  value={driverSelfieKtpPdfFileName}
                  onChangeText={setDriverSelfieKtpPdfFileName}
                  placeholder="Nama file PDF Foto Diri Memegang KTP (mis. Selfie_KTP_Driver.pdf)"
                  style={styles.searchInputBox}
                />
                <TextInput
                  value={driverSelfieKtpPdfUrl}
                  onChangeText={setDriverSelfieKtpPdfUrl}
                  placeholder="URL PDF Foto Diri Memegang KTP (https://...)"
                  style={styles.searchInputBox}
                />
              </View>

              <View style={styles.modalActionsRow}>
                <TouchableOpacity
                  style={styles.detailToggleButton}
                  onPress={() => setDriverModalVisible(false)}
                >
                  <Text style={styles.detailToggleText}>Batal</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.pdfButton} onPress={handleSaveDriver}>
                  <Text style={styles.pdfButtonText}>Simpan</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ImageBackground>
  );
}