import AlertItem from "@/src/components/alertsComponents/AlertItem";
import { useAuth } from "@/src/context/AuthContext";
import { theme } from "@/src/theme/theme";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";

type Severity = "INFO" | "WARNING" | "HIGH" | "CRITICAL";
interface Alert {
  id: string;
  title: string;
  message: string;
  severity: Severity;
  status: "ACTIVE" | "ACKNOWLEDGED" | "RESOLVED";
  createdAt: Date;
  resolvedAt: Date;
  pond: {
    id: string;
    name: string;
  },
}
export default function AlertsScreen() {
  const { authenticatedFetch } = useAuth()
  const [alerts, setAlerts] = useState<Alert[] | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadAlerts = async () => {
      setLoading(true);
      try {
        const res = await authenticatedFetch("/api/alerts");
        const result = await res.json()
        if (!res.ok) {
          throw new Error(result.message || "Unable to load ALerts ")
        }
        console.log("Results: ", result)
        setAlerts(result.alerts)
      } catch (error) {
        console.log("Error loading alerts: ", error as Error)
        setError(error instanceof Error ? error.message : "Unable to load alerts");
      } finally {
        setLoading(false)
      }
    };
    void loadAlerts();
  }, []);

  // const sortedAlerts = [...alerts!].sort((a: Severity, b:Severity) => {
  //   const order = {
  //     CRITICAL: 4,
  //     HIGH: 3,
  //     MEDIUM: 2,
  //     LOW: 1,
  //   };

  //   return order[b.severity] - order[a.severity];
  // });

  return (
    <ScrollView style={styles.container}>
      <StatusBar
        backgroundColor='#003657'
        barStyle="default"
        translucent={false}
      />
      <Text style={styles.title}>
        Alerts & Recommendations
      </Text>
      {
        loading ? (
          <View style={{ flex: 1, paddingTop: "50%" }}>
            <ActivityIndicator size={'large'} color={theme.colors.accent2} />
            <Text style={{ marginTop: 16, color: theme.colors.accent2, textAlign: 'center' }}>Just a moment</Text>
          </View>
        ) : (
          (alerts && alerts.length > 0) ? (

            alerts.map((item, index) => (
              <AlertItem
                key={index}
                alert={item.title}
                recommendation={item.message}
                severity={item.severity}
              />
            ))

          ) : (
            <View style={styles.emptyAlert}>
              <Ionicons name="alert-circle-outline" size={40} color={error ? theme.colors.errorText : theme.colors.accent2} />
              {
                error ?
                  <Text style={styles.emptyTextError}>{error}</Text>
                  :
                  <Text style={styles.emptyText}>No Alerts for now.</Text>
              }
            </View>
          )
        )
      }
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: theme.colors.background,
    // flex: 1,
    // justifyContent: "center",
    // alignItems: "center",
  },
  emptyAlert: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: "50%"
  },
  emptyText: {
    color: 'white',//theme.colors.accent2,
    marginTop: 20
  },
  emptyTextError: {
    color: theme.colors.errorText,
    marginTop: 20
  },
  title: {
    color: theme.colors.surface,
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 16,
  },
});
