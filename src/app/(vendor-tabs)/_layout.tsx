import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

export default function VendorTabLayout() {
  return (
    <Tabs 
      screenOptions={{ 
        headerShown: false, 
        tabBarActiveTintColor: '#0D69BF', 
        tabBarInactiveTintColor: '#9ca3af',
        tabBarStyle: { height: 65, paddingBottom: 10, paddingTop: 10, backgroundColor: '#FFF' }
      }}
    >
      <Tabs.Screen 
        name="index" 
        options={{ 
          title: 'Beranda', 
          tabBarIcon: ({ color }) => <MaterialCommunityIcons name="home-variant" size={26} color={color as string} /> 
        }} 
      />
      
      <Tabs.Screen 
        name="orders" 
        options={{ 
          title: 'Order', 
          tabBarIcon: ({ color }) => <MaterialCommunityIcons name="clipboard-list-outline" size={26} color={color as string} /> 
        }} 
      />

      <Tabs.Screen 
        name="bidding-ftl" 
        options={{ 
          title: 'Bidding', 
          tabBarIcon: ({ color }) => <MaterialCommunityIcons name="gavel" size={26} color={color as string} /> 
        }} 
      />

      <Tabs.Screen 
        name="profil" 
        options={{ 
          title: 'Profil', 
          tabBarIcon: ({ color }) => <MaterialCommunityIcons name="account-outline" size={26} color={color as string} /> 
        }} 
      />

      {/* Rute Halaman Mid Mile (Full Page) */}
      <Tabs.Screen 
        name="mid-mile" 
        options={{ 
          href: null, 
        }} 
      />
    </Tabs>
  );
}