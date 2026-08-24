import React from "react";
import { Dimensions, Text, View } from "react-native";
import { LineChart } from "react-native-chart-kit";
import { theme } from "../theme/theme";

const screenWidth = Dimensions.get("window").width;

interface Reading {
  recordedAt: Date;
  temperature: number;
  dissolvedOxygen: number;
  ph: number;
  turbidity: number;
  ammonia: number;
}

interface Props {
  title: string;
  readings: Reading[];
  metric:
  | "temperature"
  | "dissolvedOxygen"
  | "ph"
  | "turbidity"
  | "ammonia";
  unit: string;
}

export default function WaterQualityChart({
  title,
  readings,
  metric,
  unit,
}: Props) {
  const labels = readings.map((reading) =>
    new Date(reading.recordedAt).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    })
  );

  const data = readings.map(
    (reading) => reading[metric]
  );

  return (
    <View
      style={{
        backgroundColor: theme.colors.primary,
        borderRadius: 16,
        padding: 16,
        marginBottom: 20,
      }}
    >
      <Text
        style={{
          color: theme.colors.surface,
          fontSize: 18,
          fontWeight: "700",
          marginBottom: 16,
        }}
      >
        {title}
      </Text>

      <LineChart
        data={{
          labels,
          datasets: [
            {
              data,
            },
          ],
        }}
        width={screenWidth - 64}
        height={220}
        yAxisSuffix={unit}
        chartConfig={{
          backgroundColor: theme.colors.primary,
          backgroundGradientFrom:
            theme.colors.primary,
          backgroundGradientTo:
            theme.colors.primary,

          decimalPlaces: 1,

          color: (opacity = 1) =>
            `rgba(255,255,255,${opacity})`,

          labelColor: (opacity = 1) =>
            `rgba(255,255,255,${opacity})`,
        }}
        bezier
        style={{
          borderRadius: 16,
        }}
      />
    </View>
  );
}