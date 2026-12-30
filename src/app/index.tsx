import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { Redirect } from "expo-router";
import { apiRequest, getAuthToken, saveVendorDisplayName } from "../services/mitra-api";

export default function Index() {
  const [destination, setDestination] = useState<"loading" | "login" | "vendor">("loading");

  useEffect(() => {
    let active = true;
    const restoreSession = async () => {
      const token = await getAuthToken();
      if (!token) {
        if (active) setDestination("login");
        return;
      }
      try {
        const result = await apiRequest<{ user: { name: string; email: string } }>("auth/me");
        saveVendorDisplayName(result.user?.name || result.user?.email || "Mitra XPDC");
        if (active) setDestination("vendor");
      } catch {
        // apiRequest clears the token for 401 responses. Keep the local session
        // when validation fails because the endpoint is unavailable or offline.
        const restoredToken = await getAuthToken();
        if (active) setDestination(restoredToken ? "vendor" : "login");
      }
    };
    void restoreSession();
    return () => { active = false; };
  }, []);

  if (destination === "loading") {
    return <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}><ActivityIndicator /></View>;
  }
  return destination === "vendor"
    ? <Redirect href={"/(vendor-tabs)" as any} />
    : <Redirect href={"/(auth)/login" as any} />;
}
