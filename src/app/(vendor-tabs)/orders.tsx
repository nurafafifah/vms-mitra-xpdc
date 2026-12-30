import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ImageBackground, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { styles } from '../../styles/vendor/orders.styles';
import { SkeletonBlock } from '../../components/skeleton-block';

export default function OrderScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  const handleOpenCategory = (category: 'midmile' | 'firstmile' | 'lastmile') => {
    if (category === 'midmile') {
      router.push('/mid-mile');
    } else if (category === 'firstmile') {
      router.push('/first-mile');
    } else {
      router.push('/last-mile' as never);
    }
  };

  return (
    <ImageBackground
      source={require('../../../assets/images/main-bg.png')}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <StatusBar style="dark" />
      <ScrollView
        onLayout={() => setIsLoading(false)}
        showsVerticalScrollIndicator={false}
        bounces={false}
        contentContainerStyle={styles.scrollContent}
      >
        {isLoading ? (
          <View style={{ gap: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 }}>
              <SkeletonBlock style={{ width: 56, height: 56, borderRadius: 16 }} />
              <View style={{ flex: 1, gap: 8 }}>
                <SkeletonBlock style={{ width: '42%', height: 24 }} />
                <SkeletonBlock style={{ width: '82%', height: 14 }} />
              </View>
            </View>
            {[0, 1, 2].map((item) => (
              <View
                key={item}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, backgroundColor: '#FFFFFF', borderRadius: 16 }}
              >
                <SkeletonBlock style={{ width: 48, height: 48, borderRadius: 24 }} />
                <View style={{ flex: 1, gap: 8 }}>
                  <SkeletonBlock style={{ width: '62%', height: 16 }} />
                  <SkeletonBlock style={{ width: '84%', height: 12 }} />
                </View>
                <SkeletonBlock style={{ width: 24, height: 24, borderRadius: 12 }} />
              </View>
            ))}
          </View>
        ) : (
          <>
        <View style={styles.headerContentRow}>
          <View style={styles.headerTextContainer}>
            <View style={styles.iconBoxLarge}>
              <MaterialCommunityIcons
                name="clipboard-text-outline"
                size={28}
                color="#0284C7"
              />
            </View>
            <Text style={styles.headerTitle}>Orders</Text>
            <Text style={styles.headerSubtitle}>
              Kelola pesanan pengiriman Anda dengan mudah
            </Text>
          </View>

          <View style={styles.boxIllustrationContainer}>
            <View style={styles.cardboardBox}>
              <View style={styles.boxFlapTop} />
              <View style={styles.boxTapeVertical} />
            </View>
          </View>
        </View>

        <View style={styles.menuListContainer}>
          <TouchableOpacity
            style={styles.menuCard}
            activeOpacity={0.8}
            onPress={() => handleOpenCategory('midmile')}
          >
            <View style={styles.menuCardLeft}>
              <View style={[styles.menuIconCircle, { backgroundColor: '#E0F2FE' }]}>
                <MaterialCommunityIcons name="truck-fast" size={26} color="#0284C7" />
              </View>
              <View style={styles.menuTextContainer}>
                <Text style={styles.menuTitle}>Mid Mile (Lintas)</Text>
                <Text style={styles.menuDesc}>Pengiriman jarak menengah antar kota</Text>
              </View>
            </View>
            <View style={styles.arrowButton}>
              <MaterialCommunityIcons name="chevron-right" size={20} color="#2563EB" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuCard}
            activeOpacity={0.8}
            onPress={() => handleOpenCategory('firstmile')}
          >
            <View style={styles.menuCardLeft}>
              <View style={[styles.menuIconCircle, { backgroundColor: '#F3E8FF' }]}>
                <MaterialCommunityIcons
                  name="map-marker-radius"
                  size={26}
                  color="#9333EA"
                />
              </View>
              <View style={styles.menuTextContainer}>
                <Text style={styles.menuTitle}>First Mile (Pickup)</Text>
                <Text style={styles.menuDesc}>Penjemputan barang dari lokasi Anda</Text>
              </View>
            </View>
            <View style={styles.arrowButton}>
              <MaterialCommunityIcons name="chevron-right" size={20} color="#2563EB" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuCard}
            activeOpacity={0.8}
            onPress={() => handleOpenCategory('lastmile')}
          >
            <View style={styles.menuCardLeft}>
              <View style={[styles.menuIconCircle, { backgroundColor: '#DCFCE7' }]}>
                <MaterialCommunityIcons name="cube-send" size={26} color="#16A34A" />
              </View>
              <View style={styles.menuTextContainer}>
                <Text style={styles.menuTitle}>Last Mile (Deliver)</Text>
                <Text style={styles.menuDesc}>Pengantaran ke tujuan akhir</Text>
              </View>
            </View>
            <View style={styles.arrowButton}>
              <MaterialCommunityIcons name="chevron-right" size={20} color="#2563EB" />
            </View>
          </TouchableOpacity>
        </View>
          </>
        )}
      </ScrollView>
    </ImageBackground>
  );
}
