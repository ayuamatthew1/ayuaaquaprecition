import { router } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";

const AdminRedirectScreen = () => {
  useEffect(() => {
    router.replace("/admin/dashboard");
  }, []);

  // Correct: Always return valid JSX to prevent layout flashes or errors
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <ActivityIndicator size="large" color="#0000ff" />
    </View>
  );
};

export default AdminRedirectScreen;
