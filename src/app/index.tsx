import { Redirect } from "expo-router";

export default function Index() {
    const isLogin = (typeof localStorage !== 'undefined' && localStorage.getItem('isLogin') === 'true') ? true : false;
    if(isLogin){
        // Redirect to the appropriate dashboard based on user role
        const vendorName = localStorage.getItem('vendorName');
        if (vendorName === "nurafifahhasanah5@gmail.com-") {
            return <Redirect href={"/(admin-tabs)" as any} />;
        } else {
            return <Redirect href={"/(vendor-tabs)" as any} />;
        }
    }
    // Saat aplikasi pertama kali dibuka, langsung arahkan ke halaman login
    return <Redirect href={"/(auth)/login" as any} />;
}