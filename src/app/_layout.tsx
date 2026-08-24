import { AuthGate } from "@/src/components/AuthGate";
import { Stack } from "expo-router";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthProvider } from "../context/AuthContext";
import { theme } from "../theme/theme";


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
          <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
            <Stack screenOptions={{
              headerShown: false,
              statusBarStyle: "light",
              statusBarBackgroundColor: "#003657",

            }}>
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
