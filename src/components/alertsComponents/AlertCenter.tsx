import { theme } from "@/src/theme/theme";
import React from "react";
import { StyleSheet, View } from "react-native";
import AlertItem from "./AlertItem";

interface Alert {
  alert: string;
  recommendation: string;
  severity: "INFO" | "WARNING" | "HIGH" | "CRITICAL";
}

interface Props {
  alerts: Alert[];
}

export default function AlertCenter({
  alerts,
}: Props) {
  return (
    <View style={styles.container}>
      {alerts.map((item, index) => (
        <AlertItem
          key={index}
          alert={item.alert}
          recommendation={item.recommendation}
          severity={item.severity}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
    marginBottom: 40,
  },
});