import { AuthGate } from "@/src/components/AuthGate";
import { Stack } from "expo-router";
import { StatusBar } from "react-native";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthProvider } from "../context/AuthContext";


export default function RootLayout() {

  // useEffect(() => {
  //   if (Platform.OS === 'android') {
  //     // 1. Set the background color of the bottom navigation keys bar
  //     NavigationBar.setBackgroundColorAsync(theme.colors.background || "#f5f6fa");

  //     // 2. Adjust navigation key visibility colors based on background lightness
  //     // Use 'dark' buttons for light backgrounds, 'light' buttons for dark backgrounds
  //     NavigationBar.setButtonStyleAsync("dark");
  //   }
  // }, []);

  return (
    <AuthProvider>
      <AuthGate>
        <KeyboardProvider>
          <StatusBar
            backgroundColor='#003657'//{theme.colors.background || "#3b5ad4"} // Top status bar container color
            barStyle="dark-content" // Battery/Wifi icon colors ('light-content' for dark themes)
            translucent={false} // Prevents app contents from leaking underneath the status bar
          />

          <SafeAreaView style={{ flex: 1 }}>
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="(auth)" />
              <Stack.Screen name="admin" />
            </Stack>
          </SafeAreaView>
        </KeyboardProvider>
      </AuthGate>
    </AuthProvider>
  );
}
