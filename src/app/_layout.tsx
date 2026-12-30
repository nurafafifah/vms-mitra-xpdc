import { Stack } from "expo-router";
import { AppAlertProvider } from "../components/app-alert-provider";

export default function RootLayout() {
  return (
    <AppAlertProvider>
      <Stack screenOptions={{ headerShown: false }}>
        {/* Pintu masuk utama: Grup Login */}
        <Stack.Screen name="(auth)" />

        {/* Rute untuk Dashboard Admin (Mas Ammar) */}
        <Stack.Screen name="(admin-tabs)" />

        {/* Rute untuk Dashboard Mitra Vendor (Project kita selanjutnya) */}
        <Stack.Screen name="(vendor-tabs)" />

        {/* Halaman operasional & lelang */}
        <Stack.Screen name="first-mile" />
        <Stack.Screen name="mid-mile" />
        <Stack.Screen name="last-mile" />
        <Stack.Screen name="bidding-detail" />
        <Stack.Screen name="bidding-submit" />
      </Stack>
    </AppAlertProvider>
  );
}
