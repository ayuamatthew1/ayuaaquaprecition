import { predictWaterQuality } from "@/src/ai/waterQualityPredictor";
import AIRiskAnalysisCard from "@/src/components/AIAnalysisCard";
import Separator from "@/src/components/Saparator";
import SensorCard from "@/src/components/SensorCard";
import WaterQualitySummary from "@/src/components/WaterQualitySummary";
import { useAuth } from "@/src/context/AuthContext";
import { calculateWaterQuality } from "@/src/utils/calculateWaterQuality";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { theme } from "../../theme/theme";

type DashboardReading = {
  id: string;
  temperature: number;
  ph: number;
  dissolvedOxygen: number;
  turbidity: number;
  ammonia: number | null;
  recordedAt: string;
};

type DashboardPond = {
  pondId: string;
  pondName: string;
  deviceId: string | null;
  reading: DashboardReading | null;
};

type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data: T;
};

export default function DashboardScreen() {
  const { authenticatedFetch, user } = useAuth();
  const [ponds, setPonds] = useState<DashboardPond[]>([]);
  const [selectedPond, setSelectedPond] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

  const loadDashboard = useCallback(async () => {
    try {
      setError(null);

      const response = await authenticatedFetch("/api/dashboard");
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message ?? "Unable to load dashboard data.");
      }

      const data = result.data;
      const dashboardPonds: DashboardPond[] = data.map((pond: any) => {
        const reading = pond.device?.sensorReadings?.[0] ?? null;

        return {
          pondId: pond.id,
          pondName: pond.name,
          deviceId: pond.device?.id ?? null,
          reading,
        };
      });

      setPonds(dashboardPonds);
      setSelectedPond((current) => {
        const stillExists = dashboardPonds.some(
          (pond) => pond.pondId === current
        );

        return stillExists
          ? current
          : dashboardPonds[0]?.pondId ?? "";
      });

    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }, [authenticatedFetch]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  console.log("Ponds: ", ponds)

  const selectedPondData = ponds.find(
    (pond) => pond.pondId === selectedPond
  ) ?? ponds[0] ?? null;

  const reading = selectedPondData?.reading ?? null;

  if (loading) {
    return <View style={styles.centered}>
      <ActivityIndicator color={theme.colors.surface} />
      <Text style={{ color: theme.colors.surface }}>Loading...</Text>
    </View>;
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyTitle}>Dashboard unavailable</Text>
        <Text style={styles.emptyText}>{error}</Text>
      </View>
    );
  }
  const data = reading
    ? {
      ...reading,
      timestamp: new Date(reading.recordedAt),
    }
    : null;

  const waterQuality = data ? calculateWaterQuality(data) : null;

  const predictions = data ? predictWaterQuality(data) : [];

  const riskLevel = predictions.some(
    (prediction) => prediction.severity === "HIGH"
  )
    ? "High"
    : predictions.some(
      (prediction) => prediction.severity === "MEDIUM"
    )
      ? "Medium"
      : "Low";

  const recommendation =
    predictions[0]?.recommendation ??
    "All monitored water parameters are within their configured ranges.";

  const sensors = data ? [
    {
      title: "Dissolved Oxygen",
      value: data.dissolvedOxygen,
      unit: "mg/L",
      idealRange: "> 5 mg/L",
      status: data.dissolvedOxygen >= 5 ? "good" : "danger",
      icon: "water",
    },
    {
      title: "Temperature",
      value: data.temperature,
      unit: "°C",
      idealRange: "24-30 °C",
      status: data.temperature >= 24 && data.temperature <= 30 ? "good" : "warning",
      icon: "thermometer",
    },
    {
      title: "Ammonia",
      value: data.ammonia ?? "—",
      unit: data.ammonia === null ? "" : "mg/L",
      idealRange: "< 0.02 mg/L",
      status: data.ammonia === null ? "warning" : data.ammonia <= 0.02 ? "good" : data.ammonia <= 0.05 ? "warning" : "danger",
      icon: "bar-chart",
    },
    {
      title: "Turbidity",
      value: data.turbidity,
      unit: "NTU",
      idealRange: "< 25 NTU",
      status: data.turbidity < 25 ? "good" : data.turbidity < 50 ? "warning" : "danger",
      icon: "color-filter",
    },
    {
      title: "pH Level",
      value: data.ph,
      unit: "",
      idealRange: "6.5–8.5",
      status: data.ph >= 6.5 && data.ph <= 8.5 ? "good" : "warning",
      icon: "flask",
    },
  ] as const : [];

  return (
    <View style={theme.mainContainer}>
      <View style={theme.header}>
        <View>
          <Text style={styles.title}>Ayua Aquaprecipition</Text>

          <Text style={styles.subtitle}>
            {selectedPondData?.pondName + " Monitoring Dashboard"}
          </Text>
        </View>

        {data && (
          <Text style={styles.timestamp}>
            {data.timestamp.toDateString()}
          </Text>
        )}
      </View>

      <ScrollView style={theme.container}>
        {/* Pond Selection */}
        <View style={styles.typeGrid}>
          {ponds.map((pond) => (
            <TouchableOpacity
              key={pond.pondId}
              onPress={() => setSelectedPond(pond.pondId)}
              style={[
                styles.typeButton,
                selectedPond === pond.pondId &&
                styles.typeButtonSelected,
              ]}
            >
              <Text
                style={[
                  styles.typeText,
                  selectedPond === pond.pondId &&
                  styles.typeTextSelected,
                ]}
              >
                {pond.pondName}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Conditional Dashboard Content */}

        {!selectedPondData ? (
          <View style={styles.centered}>
            <Ionicons
              name="water-outline"
              size={55}
              color={theme.colors.accent2}
            />

            <Text style={styles.emptyTitle}>
              No Ponds Found
            </Text>

            <Text style={styles.emptyText}>
              Create your first pond to start monitoring water quality.
            </Text>

            <TouchableOpacity
              style={styles.createButton}
              onPress={() => router.push("/ponds/create")}
            >
              <Ionicons name="add" size={20} color={theme.colors.surface} />
              <Text style={styles.createButtonText}>Create Pond</Text>
            </TouchableOpacity>
          </View>

        ) : !reading ? (

          <View style={styles.centered}>
            <Ionicons
              name="water-outline"
              size={55}
              color={theme.colors.accent2}
            />

            <Text style={styles.emptyTitle}>
              No Sensor Readings Yet
            </Text>

            <Text style={styles.emptyText}>
              {selectedPondData.deviceId
                ? "Your monitoring device is registered, but no sensor readings have been received yet."
                : "This pond doesn't have a monitoring device yet. Connect a device to start monitoring its water quality."}
            </Text>

            {!selectedPondData.deviceId && (
              <TouchableOpacity
                style={styles.createButton}
                onPress={() => router.push("/devices")}
              >
                <Ionicons
                  name="hardware-chip-outline"
                  size={20}
                  color={theme.colors.surface}
                />

                <Text style={styles.createButtonText}>
                  Connect Device
                </Text>
              </TouchableOpacity>
            )}
          </View>

        ) : (

          <>
            <WaterQualitySummary
              score={waterQuality!.score}
              status={waterQuality!.status}
              color={waterQuality!.color}
              updatedAt={data!.timestamp}
            />

            <View style={styles.primaryCard}>
              <SensorCard
                title={sensors[0].title}
                value={sensors[0].value}
                unit={sensors[0].unit}
                idealRange={sensors[0].idealRange}
                status={sensors[0].status}
                icon={
                  <Ionicons
                    name={sensors[0].icon}
                    size={24}
                    color={theme.colors.surface}
                  />
                }
              />
            </View>

            <View style={styles.grid}>
              {sensors.slice(1).map((sensor) => (
                <View key={sensor.title} style={styles.gridItem}>
                  <SensorCard
                    title={sensor.title}
                    value={sensor.value}
                    unit={sensor.unit}
                    idealRange={sensor.idealRange}
                    status={sensor.status}
                    icon={
                      <Ionicons
                        name={sensor.icon}
                        size={24}
                        color={theme.colors.surface}
                      />
                    }
                  />
                </View>
              ))}

              <AIRiskAnalysisCard
                riskLevel={riskLevel}
                alertCount={predictions.length}
                recommendation={recommendation}
              />
            </View>
          </>
        )}
        <TouchableOpacity
          onPress={() => router.push("/admin/dashboard")}
          style={styles.createButton}
        >
          <View style={{ flex: 1, alignContent: "center", justifyContent: "space-between", flexDirection: "row", }}>
            <Text style={styles.createButtonText}>Go to Admin dashboard </Text>
            <Ionicons name="arrow-forward" size={25} color={"white"} />
          </View>
        </TouchableOpacity>
        <Separator />
        {/* <View style={{ height: 40 }} /> */}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: theme.colors.background,
  },
  emptyTitle: {
    color: theme.colors.surface,
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 8,
  },
  emptyText: {
    color: theme.colors.surface,
    opacity: 0.75,
    textAlign: "center",
    lineHeight: 21,
  },
  createButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: theme.colors.primary,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: 20,
  },
  createButtonText: {
    color: theme.colors.surface,
    fontWeight: "700",
  },
  heading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  link: {

  },
  timestamp: {
    fontSize: 10,
    color: theme.colors.accent2,
    margin: 4,
    fontWeight: "700",
  },
  title: {
    fontSize: 30,
    fontWeight: "700",
    color: theme.colors.surface,
    marginBottom: 8,
  },
  subtitle: {
    // fontSize: 16,
    color: theme.colors.surface,
  },
  primaryCard: {
    marginBottom: 15,
    marginTop: 15,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  gridItem: {
    width: "48%",
    marginBottom: 10,
  },

  typeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    // marginBottom: 22,
  },
  typeButton: {
    borderWidth: 1,
    borderColor: theme.colors.surface,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  typeButtonSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  typeText: {
    color: theme.colors.surface,
    fontWeight: "600",
  },
  typeTextSelected: {
    color: theme.colors.surface,
  },
});
