import { predictWaterQuality } from "@/src/ai/waterQualityPredictor";
import WaterQualityChart from "@/src/components/WaterQualityChart";
import { useAuth } from "@/src/context/AuthContext";
import { theme } from "@/src/theme/theme";
import { calculateWaterQuality } from "@/src/utils/calculateWaterQuality";
import { Ionicons } from "@expo/vector-icons";
import { Link, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

export default function PondDetailsScreen() {
  const { id } = useLocalSearchParams();
  const { authenticatedFetch } = useAuth();
  const [loading, setLoading] = useState(true);
  const [pondData, setPondData] = useState<any>(null);

  const [selectedMetric, setSelectedMetric] = useState<
    | "temperature"
    | "dissolvedOxygen"
    | "ph"
    | "turbidity"
    | "ammonia"
  >("temperature");

  const loadPond = useCallback(async () => {
    try {
      setLoading(true);

      const response = await authenticatedFetch(`/api/ponds/${id}`);

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message);
      }
      console.log("Result: ", result);
      setPondData(result.data);
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error
          ? error.message
          : "Unable to load pond."
      );
    } finally {
      setLoading(false);
    }
  }, [authenticatedFetch, id]);

  useEffect(() => {
    void loadPond();
  }, [loadPond]);


  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator
          size="large"
          color={theme.colors.primary}
        />
      </View>
    );
  }
  // ...

  console.log("PondData: ", pondData);
  if (!pondData) {
    return (
      <View style={styles.container}>
        <Text>Pond not found.</Text>
      </View>
    );
  }

  const device = pondData?.device ?? null;
  const pondReadings = device ? device.sensorReadings : []
  const sensor = pondReadings[0] ?? [];

  const metricValues = pondReadings.map((reading: any) => Number(reading?.[selectedMetric]))
    .filter((value: number) => !isNaN(value) && value !== null && value !== undefined);

  const average = (metricValues && metricValues.length) > 0
    ? metricValues.reduce((sum: number, value: number) => sum + value, 0) / metricValues.length
    : 0;

  const highest = metricValues && metricValues.length > 0 ? Math.max(...metricValues) : 0;
  const lowest = metricValues && metricValues.length > 0 ? Math.min(...metricValues) : 0;

  const firstValue = metricValues[0] ?? 0;
  const lastValue = metricValues[metricValues.length - 1] ?? 0;

  const batteryLevel = device?.batteryLevel ?? 0;
  const deviceHealth = device?.status === "ONLINE"
    ? Math.round(
      (batteryLevel +
        (device.signalStrength === "STRONG"
          ? 100
          : device.signalStrength === "GOOD"
            ? 80
            : device.signalStrength === "FAIR"
              ? 60
              : 40)) / 2
    ) : 0;

  const batteryColor =
    batteryLevel >= 70
      ? "#4CAF50"
      : batteryLevel >= 40
        ? "#FFC107"
        : "#F44336";

  const pondSchedules = pondData.schedules ?? [];
  const pondAlerts = pondData.alerts ?? [];

  const hasReadings = pondReadings && pondReadings.length > 0 ? true : false;


  let trend = "No Data";
  let trendIcon = "–";

  if (metricValues.length > 0) {
    trend = "Stable";
    trendIcon = "→";

    if (lastValue > firstValue) {
      trend = "Increasing";
      trendIcon = "↑";
    }

    if (lastValue < firstValue) {
      trend = "Decreasing";
      trendIcon = "↓";
    }
  }

  const alerts = sensor ? predictWaterQuality(sensor) : [];

  const waterQualityScore = sensor
    ? calculateWaterQuality({
      temperature: sensor.temperature,
      dissolvedOxygen: sensor.dissolvedOxygen,
      ammonia: sensor.ammonia,
      turbidity: sensor.turbidity,
      ph: sensor.ph,
    })
    : { score: 0, status: "Critical", color: "#F44336" };

  const metricConfig = {
    temperature: {
      title: "Temperature Trend",
      unit: "°C",
    },

    dissolvedOxygen: {
      title: "Dissolved Oxygen Trend",
      unit: " mg/L",
    },

    ph: {
      title: "pH Trend",
      unit: "",
    },

    turbidity: {
      title: "Turbidity Trend",
      unit: " NTU",
    },

    ammonia: {
      title: "Ammonia Trend",
      unit: " mg/L",
    },
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View>
        <Text style={styles.title}>
          {pondData.name}
        </Text>
        <Text style={styles.subtitle}>
          {pondData.fishBatches[0]?.species}
        </Text>
      </View>
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Pond Overview */}
        <View style={styles.overviewCard}>
          <View style={styles.overviewRow}>
            <Ionicons
              name="fish"
              size={24}
              color={theme.colors.surface}
            />

            <View>
              <Text style={styles.overviewLabel}>
                Fish Population
              </Text>

              <Text style={styles.overviewValue}>
                {pondData.fishBatches[0]?.quantity.toLocaleString()}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.overviewRow}>
            <Ionicons
              name="water"
              size={24}
              color={theme.colors.surface}
            />

            <View>
              <Text style={styles.overviewLabel}>
                Water Volume
              </Text>

              <Text style={styles.overviewValue}>
                {pondData.waterVolume.toLocaleString()} L
              </Text>
            </View>
          </View>
        </View>

        {/* Device Information */}

        <Text style={styles.sectionHeading}>
          Device Information
        </Text>
        {
          device ? (
            <View style={styles.deviceCard}>

              <View style={styles.deviceRow}>
                <Text style={styles.deviceLabel}>
                  Serial Number
                </Text>

                <Text style={styles.deviceValue}>
                  {device?.serialNumber}
                </Text>
              </View>

              <View style={styles.deviceRow}>
                <Text style={styles.deviceLabel}>
                  Status
                </Text>

                <Text
                  style={{
                    color:
                      device?.status === "ONLINE"
                        ? "#4CAF50"
                        : "#F44336",
                    fontWeight: "700",
                  }}
                >
                  {device?.status}
                </Text>
              </View>

              <View style={styles.deviceRow}>
                <Text style={styles.deviceLabel}>
                  Battery
                </Text>

                <Text
                  style={{
                    color: batteryColor,
                    fontWeight: "700",
                  }}
                >
                  {device?.batteryLevel}%
                </Text>
              </View>

              <View style={styles.deviceRow}>
                <Text style={styles.deviceLabel}>
                  Signal
                </Text>

                <Text style={styles.deviceValue}>
                  {device?.signalStrength}
                </Text>
              </View>

              <View style={styles.deviceRow}>
                <Text style={styles.deviceLabel}>
                  Firmware
                </Text>

                <Text style={styles.deviceValue}>
                  v{device?.firmwareVersion}
                </Text>
              </View>

              <View style={styles.deviceRow}>
                <Text style={styles.deviceLabel}>
                  Device Health
                </Text>

                <Text
                  style={{
                    color:
                      deviceHealth >= 80
                        ? "#4CAF50"
                        : deviceHealth >= 60
                          ? "#FFC107"
                          : "#F44336",

                    fontWeight: "700",
                  }}
                >
                  {deviceHealth}%
                </Text>
              </View>
            </View>
          ) : (
            <View style={{ height: 100, flex: 1, justifyContent: "center", alignContent: "center", margin: 20 }} >
              {/* <Ionicons name="desktop" size={50} style={{ alignSelf: "center", color: theme.colors.primary }} /> */}
              <Text style={{ color: theme.colors.surface, textAlign: "center", margin: 10 }}>No Device Found</Text>
              <Link href={"/devices"}
                style={{
                  backgroundColor: theme.colors.primary,
                  color: theme.colors.surface,
                  alignSelf: "center",
                  padding: 10,
                  borderRadius: 8
                }}
              >
                Buy Device
              </Link>
            </View>
          )
        }

        <View style={styles.scoreCard}>
          <Text style={styles.sectionTitle}>
            Water Quality Score
          </Text>

          <Text style={[styles.score, { color: waterQualityScore.color }]}>
            {sensor ? `${waterQualityScore.score}%` : "--"}
          </Text>

          <Text style={[styles.scoreStatus, { color: waterQualityScore.color }]}>
            {sensor
              ? waterQualityScore.score >= 90
                ? "Excellent"
                : waterQualityScore.score >= 70
                  ? "Good"
                  : waterQualityScore.score >= 50
                    ? "Warning"
                    : "Critical"
              : "No Data"}
          </Text>
        </View>

        <Text style={styles.sectionHeading}>
          Current Water Parameters
        </Text>

        {!sensor ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              No current sensor readings are available for this pond.
            </Text>
          </View>
        ) : (
          <>
            <View style={styles.metricCard}>
              <Ionicons
                name="thermometer"
                size={24}
                color={theme.colors.surface}
              />

              <Text style={styles.metricTitle}>
                Temperature
              </Text>

              <Text style={styles.metricValue}>
                {sensor.temperature} °C
              </Text>
            </View>

            <View style={styles.metricRow}>
              <View
                style={[
                  styles.metricCard,
                  { flex: 1 },
                ]}
              >
                <Ionicons
                  name="water"
                  size={24}
                  color={theme.colors.surface}
                />

                <Text style={styles.metricTitle}>
                  Dissolved Oxygen
                </Text>

                <Text style={styles.metricValue}>
                  {sensor.dissolvedOxygen} mg/L
                </Text>
              </View>

              <View
                style={[
                  styles.metricCard,
                  { flex: 1 },
                ]}
              >
                <Ionicons
                  name="flask"
                  size={24}
                  color={theme.colors.surface}
                />

                <Text style={styles.metricTitle}>
                  pH Level
                </Text>

                <Text style={styles.metricValue}>
                  {sensor.ph}
                </Text>
              </View>
            </View>

            <View style={styles.metricRow}>
              <View
                style={[
                  styles.metricCard,
                  { flex: 1 },
                ]}
              >
                <Ionicons
                  name="color-filter"
                  size={24}
                  color={theme.colors.surface}
                />

                <Text style={styles.metricTitle}>
                  Turbidity
                </Text>

                <Text style={styles.metricValue}>
                  {sensor.turbidity} NTU
                </Text>
              </View>

              <View
                style={[
                  styles.metricCard,
                  { flex: 1 },
                ]}
              >
                <Ionicons
                  name="bar-chart"
                  size={24}
                  color={theme.colors.surface}
                />

                <Text style={styles.metricTitle}>
                  Ammonia
                </Text>

                <Text style={styles.metricValue}>
                  {sensor.ammonia} mg/L
                </Text>
              </View>
            </View>

            <View style={{ height: 40 }} />
          </>
        )}

        <Text style={styles.sectionHeading}>
          Today's Feeding Schedule
        </Text>

        {/* Ponds Section */}

        {pondSchedules.length === 0 && (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              No feeding schedules created.
            </Text>
          </View>
        )}

        {pondSchedules.map((schedule: any) => (
          <View
            key={schedule.id}
            style={styles.feedCard}
          >
            <View style={styles.feedHeader}>
              <Text style={styles.feedTime}>
                {schedule.time}
              </Text>

              <Text
                style={[
                  styles.feedStatus,
                  {
                    color: schedule.isCompleted
                      ? "#4CAF50"
                      : "#FFC107",
                  },
                ]}
              >
                {schedule.isCompleted
                  ? "Completed"
                  : "Upcoming"}
              </Text>
            </View>

            <Text style={styles.feedType}>
              {schedule.feedType}
            </Text>

            <Text style={styles.feedQuantity}>
              {schedule.quantity} {schedule.unit}
            </Text>

            <Text style={styles.feedDays}>
              {schedule.repeatDays.join(", ")}
            </Text>
          </View>
        ))}

        {/* AI Recommendations */}

        <Text style={styles.sectionHeading}>
          AI Recommendations
        </Text>

        {alerts.length === 0 && (
          <View style={styles.aiCard}>
            <Ionicons
              name="checkmark-circle"
              size={30}
              color="#4CAF50"
            />

            <Text style={styles.aiTitle}>
              Water Quality is Excellent
            </Text>

            <Text style={styles.aiText}>
              All monitored parameters are within
              recommended ranges.
            </Text>
          </View>
        )}

        {alerts.map((item, index) => (
          <View
            key={index}
            style={styles.aiCard}
          >
            <View style={styles.aiHeader}>
              <Ionicons
                name="warning"
                size={22}
                color={
                  item.severity === "HIGH"
                    ? "#F44336"
                    : "#FFC107"
                }
              />

              <Text style={styles.aiTitle}>
                {item.alert}
              </Text>
            </View>

            <Text style={styles.aiText}>
              {item.recommendation}
            </Text>

            <View
              style={[
                styles.severityBadge,
                {
                  backgroundColor:
                    item.severity === "HIGH"
                      ? "#F44336"
                      : "#FFC107",
                },
              ]}
            >
              <Text style={styles.severityText}>
                {item.severity} RISK
              </Text>
            </View>
          </View>
        ))}

        {/* Metric Selection */}
        <Text style={styles.sectionHeading}>
          Water Quality Trends
        </Text>
        <View style={styles.metricSelector}>
          <TouchableOpacity
            style={[
              styles.metricChip,
              selectedMetric === "temperature" &&
              styles.activeMetricChip,
            ]}
            onPress={() =>
              setSelectedMetric("temperature")
            }
          >
            <Text
              style={[
                styles.metricChipText,
                selectedMetric === "temperature" &&
                styles.activeMetricChipText,
              ]}
            >
              Temp
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.metricChip,
              selectedMetric ===
              "dissolvedOxygen" &&
              styles.activeMetricChip,
            ]}
            onPress={() =>
              setSelectedMetric(
                "dissolvedOxygen"
              )
            }
          >
            <Text
              style={[
                styles.metricChipText,
                selectedMetric ===
                "dissolvedOxygen" &&
                styles.activeMetricChipText,
              ]}
            >
              DO
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.metricChip,
              selectedMetric === "ph" &&
              styles.activeMetricChip,
            ]}
            onPress={() =>
              setSelectedMetric("ph")
            }
          >
            <Text
              style={[
                styles.metricChipText,
                selectedMetric === "ph" &&
                styles.activeMetricChipText,
              ]}
            >
              pH
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.metricChip,
              selectedMetric ===
              "turbidity" &&
              styles.activeMetricChip,
            ]}
            onPress={() =>
              setSelectedMetric(
                "turbidity"
              )
            }
          >
            <Text
              style={[
                styles.metricChipText,
                selectedMetric ===
                "turbidity" &&
                styles.activeMetricChipText,
              ]}
            >
              Turbidity
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.metricChip,
              selectedMetric ===
              "ammonia" &&
              styles.activeMetricChip,
            ]}
            onPress={() =>
              setSelectedMetric(
                "ammonia"
              )
            }
          >
            <Text
              style={[
                styles.metricChipText,
                selectedMetric ===
                "ammonia" &&
                styles.activeMetricChipText,
              ]}
            >
              Ammonia
            </Text>
          </TouchableOpacity>
        </View>

        {hasReadings ? (
          <WaterQualityChart
            title={metricConfig[selectedMetric].title}
            readings={pondReadings}
            metric={selectedMetric}
            unit={metricConfig[selectedMetric].unit}
          />
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              No trend data available for this pond yet.
            </Text>
          </View>
        )}

        <View style={styles.analyticsCard}>
          <Text style={styles.analyticsTitle}>
            Analytics Summary
          </Text>

          <View style={styles.analyticsGrid}>
            <View style={styles.analyticsItem}>
              <Text style={styles.analyticsLabel}>
                Average
              </Text>

              <Text style={styles.analyticsValue}>
                {average.toFixed(1)}
                {
                  metricConfig[selectedMetric]
                    .unit
                }
              </Text>
            </View>

            <View style={styles.analyticsItem}>
              <Text style={styles.analyticsLabel}>
                Highest
              </Text>

              <Text style={styles.analyticsValue}>
                {highest.toFixed(1)}
                {
                  metricConfig[selectedMetric]
                    .unit
                }
              </Text>
            </View>

            <View style={styles.analyticsItem}>
              <Text style={styles.analyticsLabel}>
                Lowest
              </Text>

              <Text style={styles.analyticsValue}>
                {lowest.toFixed(1)}
                {
                  metricConfig[selectedMetric]
                    .unit
                }
              </Text>
            </View>

            <View style={styles.analyticsItem}>
              <Text style={styles.analyticsLabel}>
                Trend
              </Text>

              <Text
                style={[
                  styles.analyticsValue,
                  {
                    color:
                      trend === "Increasing"
                        ? "#4CAF50"
                        : trend ===
                          "Decreasing"
                          ? "#F44336"
                          : "#FFC107",
                  },
                ]}
              >
                {trendIcon} {trend}
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionHeading}>
          Recent Alerts
        </Text>

        {pondAlerts.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              No recent alerts.
            </Text>
          </View>
        ) : (
          pondAlerts.map((alert: any) => (
            <View
              key={alert.id}
              style={styles.alertCard}
            >
              <View style={styles.alertHeader}>
                <Text
                  style={[
                    styles.alertSeverity,
                    {
                      color:
                        alert.severity === "HIGH"
                          ? "#F44336"
                          : alert.severity ===
                            "MEDIUM"
                            ? "#FFC107"
                            : "#4CAF50",
                    },
                  ]}
                >
                  {alert.severity}
                </Text>

                <Text style={styles.alertDate}>
                  {alert.createdAt.toLocaleDateString()}
                </Text>
              </View>

              <Text style={styles.alertTitle}>
                {alert.title}
              </Text>

              <Text
                style={styles.alertDescription}
              >
                {alert.description}
              </Text>

              <Text
                style={{
                  color: alert.resolved
                    ? "#4CAF50"
                    : "#F44336",
                  marginTop: 10,
                  fontWeight: "700",
                }}
              >
                {alert.resolved
                  ? "Resolved"
                  : "Active"}
              </Text>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    padding: 16,
  },

  title: {
    fontSize: 30,
    fontWeight: "700",
    color: theme.colors.surface,
  },

  subtitle: {
    fontSize: 16,
    color: "#aaa",
    marginBottom: 24,
  },

  overviewCard: {
    backgroundColor: theme.colors.primary,
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
  },

  overviewRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },

  overviewLabel: {
    color: "#bbb",
    fontSize: 14,
  },

  overviewValue: {
    color: theme.colors.surface,
    fontSize: 22,
    fontWeight: "700",
  },

  divider: {
    height: 1,
    backgroundColor: "#444",
    marginVertical: 20,
  },

  sectionHeading: {
    color: theme.colors.surface,
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 12,
  },

  deviceCard: {
    backgroundColor: theme.colors.primary,
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
  },

  deviceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  deviceLabel: {
    color: "#bbb",
  },

  deviceValue: {
    color: theme.colors.surface,
    fontWeight: "600",
  },

  scoreCard: {
    backgroundColor: theme.colors.primary,
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    marginBottom: 20,
  },

  sectionTitle: {
    color: theme.colors.surface,
    fontSize: 18,
    fontWeight: "600",
  },

  score: {
    fontSize: 48,
    fontWeight: "700",
    color: "#1eeb25",
    marginTop: 12,
  },

  scoreStatus: {
    color: "#1eeb25",
    fontWeight: "700",
  },

  metricRow: {
    flexDirection: "row",
    gap: 16,
  },

  metricCard: {
    backgroundColor: theme.colors.primary,
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
  },

  metricTitle: {
    color: theme.colors.surface,
    marginTop: 10,
  },

  metricValue: {
    color: theme.colors.surface,
    fontSize: 24,
    fontWeight: "700",
    marginTop: 4,
  },

  error: {
    color: theme.colors.surface,
    fontSize: 20,
  },

  feedCard: {
    backgroundColor: theme.colors.primary,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },

  feedHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  feedTime: {
    color: theme.colors.surface,
    fontSize: 18,
    fontWeight: "700",
  },

  feedStatus: {
    fontWeight: "700",
  },

  feedType: {
    color: theme.colors.surface,
    marginTop: 12,
    fontSize: 16,
  },

  feedQuantity: {
    color: theme.colors.surface,
    fontWeight: "700",
    fontSize: 22,
    marginTop: 4,
  },

  feedDays: {
    color: "#aaa",
    marginTop: 8,
  },

  emptyCard: {
    backgroundColor: theme.colors.primary,
    padding: 20,
    borderRadius: 16,
    marginBottom: 25,
  },

  emptyText: {
    color: "#aaa",
    textAlign: "center",
  },

  aiCard: {
    backgroundColor: theme.colors.primary,
    borderRadius: 16,
    padding: 16,
    marginBottom: 30,
  },

  aiHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  aiTitle: {
    color: theme.colors.surface,
    fontSize: 18,
    fontWeight: "700",
  },

  aiText: {
    color: "#ccc",
    marginTop: 12,
    lineHeight: 22,
  },

  severityBadge: {
    alignSelf: "flex-start",
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },

  severityText: {
    color: "#fff",
    fontWeight: "700",
  },

  metricSelector: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
  },

  metricChip: {
    backgroundColor:
      theme.colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },

  activeMetricChip: {
    backgroundColor: theme.colors.secondary,
  },

  metricChipText: {
    color: theme.colors.surface,
    fontWeight: "600",
  },

  activeMetricChipText: {
    color: "#fff",
  },

  analyticsCard: {
    backgroundColor: theme.colors.primary,
    borderRadius: 16,
    padding: 16,
    marginBottom: 36,
  },

  analyticsTitle: {
    color: theme.colors.surface,
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
  },

  analyticsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 16,
  },

  analyticsItem: {
    width: "48%",
  },

  analyticsLabel: {
    color: "#999",
    fontSize: 14,
  },

  analyticsValue: {
    color: theme.colors.surface,
    fontSize: 18,
    fontWeight: "700",
    marginTop: 4,
  },

  alertCard: {
    backgroundColor: theme.colors.primary,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },

  alertHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  alertSeverity: {
    fontWeight: "700",
  },

  alertDate: {
    color: "#999",
  },

  alertTitle: {
    color: theme.colors.surface,
    fontSize: 18,
    fontWeight: "700",
    marginTop: 8,
  },

  alertDescription: {
    color: "#ccc",
    marginTop: 6,
    lineHeight: 22,
  },
});