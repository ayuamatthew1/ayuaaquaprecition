import AlertItem from "@/src/components/alertsComponents/AlertItem";
import { useAuth } from "@/src/context/AuthContext";
import { theme } from "@/src/theme/theme";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from "react-native";

type Severity = "INFO" | "WARNING" | "HIGH" | "CRITICAL";
type AlertStatus = "ACTIVE" | "ACKNOWLEDGED" | "RESOLVED";
interface AlertData {
  id: string;
  title: string;
  message: string;
  severity: Severity;
  status: AlertStatus;
  createdAt: Date;
  resolvedAt: Date;
  pond: {
    id: string;
    name: string;
  },
}
export default function AlertsScreen() {
  const { authenticatedFetch } = useAuth()
  const [alerts, setAlerts] = useState<AlertData[] | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);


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

  useEffect(() => {
    void loadAlerts();
  }, []);

  // SORT ALERTS
  const statusPriority: Record<AlertStatus, number> = {
    ACTIVE: 0,
    ACKNOWLEDGED: 1,
    RESOLVED: 2,
  };

  const severityPriority: Record<Severity, number> = {
    CRITICAL: 3,
    HIGH: 2,
    WARNING: 1,
    INFO: 0,
  };

  const sortedAlerts = [...(alerts || [])].sort((a, b) => {
    const statusA = statusPriority[a.status as AlertStatus] ?? 99;
    const statusB = statusPriority[b.status as AlertStatus] ?? 99;

    if (statusA !== statusB) {
      return statusA - statusB;
    }

    const severityA = severityPriority[a.severity as Severity] ?? 0;
    const severityB = severityPriority[b.severity as Severity] ?? 0;

    return severityB - severityA;
  });



  const handleChangeStatus = async (alertId: string, status: AlertStatus) => {
    try {
      if (!alertId || !status) {
        throw new Error("Alert Id and status are required");
      }

      const res = await authenticatedFetch(`/api/alerts/${alertId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status })
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.message || "Unable to update status, Please try again.");
      }
      Alert.alert("Status Updated ", result.message || "Status updated successfully.")
      void loadAlerts()
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to update alert, \nPlease try again.";
      Alert.alert("Update Failed.", message)
      console.log("Error changing status: ", error)
    }
  }

  return (
    <View style={theme.mainContainer}>
      <View style={theme.header}>
        <Text style={styles.title}>
          Alerts & Recommendations
        </Text>
      </View>

      <ScrollView style={theme.container}>
        {
          loading ? (
            <View style={{ flex: 1, paddingTop: "50%" }}>
              <ActivityIndicator size={'large'} color={theme.colors.accent2} />
              <Text style={{ marginTop: 16, color: theme.colors.accent2, textAlign: 'center' }}>Just a moment..</Text>
            </View>
          ) : (
            (sortedAlerts && sortedAlerts.length > 0) ? (
              sortedAlerts.map((item) => (
                <AlertItem
                  key={item.id}
                  alert={item}
                  onChangeStatus={handleChangeStatus}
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

        <View style={{ height: 50 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({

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
    fontSize: 30,
    fontWeight: "700",
    marginBottom: 16,
  },
});
