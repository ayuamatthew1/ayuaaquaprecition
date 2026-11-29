
import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { useAuth } from "../context/AuthContext";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export function usePushNotifications() {
  const { authenticatedFetch } = useAuth();

  const registerForPushNotifications = async () => {
    console.log("1. Starting push registration");
    if (Platform.OS === "web") return null;

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "Ayua Notifications",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#2563EB",
      });
    }

    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();

    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      console.log("Push notification permission not granted.");
      return null;
    }

    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId ??
      Constants.easConfig?.projectId;
    console.log("3. EAS Project ID:", projectId);
    if (!projectId) {
      throw new Error("EAS project ID not found.");
    }

    const expoPushToken = (
      await Notifications.getExpoPushTokenAsync({ projectId })
    ).data;
    console.log("5. Expo push token generated");

    if (!API_URL) {
      throw new Error("API URL is not configured.");
    }

    console.log("6. Calling backend:", `${API_URL}/api/notifications/register-token`);


    const response = await authenticatedFetch(
      `${API_URL}/api/notifications/register-token`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token: expoPushToken,
          platform: Platform.OS,
        }),
      }
    );
    console.log("7. Backend response:", response.status);
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to register push token.");
    }

    return expoPushToken;
  };

  return { registerForPushNotifications };
}
