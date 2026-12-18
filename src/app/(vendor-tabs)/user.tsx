import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, SafeAreaView, Text, TouchableOpacity, View } from 'react-native';

// Panggil file styles
import { styles } from '../../styles/vendor/user.styles';

export default function UserScreen() {
  // 1. STATE UNTUK API
  const [isLoading, setIsLoading] = useState(true);
  const [menus, setMenus] = useState<any[]>([]);

  // 2. RUANG UNTUK API TIM IT
  useEffect(() => {
    // TODO (Tim IT): Hapus blok setTimeout dan fetch data menu user dari Database
    setTimeout(() => {
      setMenus([
        { title: "Transporter Lintas", icon: "truck-check-outline", route: "/user/transporter" },
        { title: "Expeditor SCV", icon: "account-hard-hat", route: "/user/expeditor" }
      ]);
      setIsLoading(false);
    }, 1500);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.headerTitle}>Menu User</Text>
      
      {/* 3. TAMPILAN LOADING VS TAMPILAN DATA */}
      {isLoading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#0D69BF" />
          <Text style={{ marginTop: 10, color: "#6B7280" }}>Memeriksa hak akses...</Text>
        </View>
      ) : (
        menus.map((item, index) => (
          <TouchableOpacity key={index} style={styles.menuCard}>
            <View style={styles.iconContainer}>
              <MaterialCommunityIcons name={item.icon} size={24} color="#0D69BF" />
            </View>
            <Text style={styles.menuText}>{item.title}</Text>
            <MaterialCommunityIcons name="chevron-right" size={24} color="#9CA3AF" />
          </TouchableOpacity>
        ))
      )}
    </SafeAreaView>
  );
}