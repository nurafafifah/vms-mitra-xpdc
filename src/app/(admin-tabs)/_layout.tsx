import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

export default function AdminTabLayout() {
  return (
    <Tabs 
      screenOptions={{ 
        tabBarActiveTintColor: '#0D69BF', 
        tabBarInactiveTintColor: '#9ca3af',
        headerShown: false, 
        tabBarStyle: { paddingBottom: 5, height: 60 }
      }}
    >
     
      <Tabs.Screen
        name="index"
        options={{
          title: 'Beranda',
          tabBarIcon: ({ color }) => <MaterialCommunityIcons name="view-dashboard" size={24} color={color as string} />,
        }}
      />
      
      <Tabs.Screen
        name="order"
        options={{
          href: null, 
        }}
      />
    </Tabs>
  );
}