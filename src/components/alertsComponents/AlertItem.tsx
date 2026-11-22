import { theme } from "@/src/theme/theme";
import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import { useState } from "react";
import { Keyboard, Modal, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";

type Severity = "INFO" | "WARNING" | "HIGH" | "CRITICAL";
type AlertStatus = "ACTIVE" | "ACKNOWLEDGED" | "RESOLVED";
interface AlertItemProps {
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

interface AlertItemComponentProps {
  alert: AlertItemProps;
  onChangeStatus: (alertId: string, value: AlertStatus) => void | Promise<void>
}

const severityConfig = {
  INFO: {
    color: "#4CAF50",
    icon: "checkmark-circle",
    label: "Low",
  },
  WARNING: {
    color: "#FFC107",
    icon: "warning",
    label: "Warning",
  },
  HIGH: {
    color: "#F44336",
    icon: "alert-circle",
    label: "High",
  },
  CRITICAL: {
    color: "#ea1d0e",
    icon: "alert-circle",
    label: "Critical",
  },
} as const;

export default function AlertItem({ alert, onChangeStatus }: AlertItemComponentProps,
) {
  const config = severityConfig[alert.severity];
  const [showModal, setShowModal] = useState(false)
  const [status, setStatus] = useState<AlertStatus>("ACKNOWLEDGED")

  const handleSave = () => {

    onChangeStatus(alert.id, status);
    setShowModal(false)
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons
          name={config.icon as any}
          size={22}
          color={config.color}
        />

        <View
          style={[
            styles.badge,
            { backgroundColor: config.color },
          ]}
        >
          <Text style={styles.badgeText}>
            {config.label}
          </Text>
        </View>
        <View style={styles.pondNameContainer}>
          <Text style={styles.pondName}>
            {alert.pond.name}
          </Text>
        </View>
      </View>

      <Text style={styles.alert}>
        {alert.title}
      </Text>

      <Text style={styles.recommendation}>
        {alert.message}
      </Text>

      <View style={styles.statusRow}>
        <Text
          style={{
            color: (alert.status !== "RESOLVED") ? "red" : "#999",
            fontWeight: "600",
            fontSize: 12,
            backgroundColor: (alert.status !== "RESOLVED") ? "white" : "#858181",
            padding: 5,
            borderRadius: 4,
            marginHorizontal: 5,
            letterSpacing: 2
          }}
        >
          {alert.status}
        </Text>
        {
          alert.status !== "RESOLVED" &&

          <TouchableOpacity
            style={[styles.actionButton,
            ]}
            onPress={() => setShowModal(true)}
          >
            <Text style={{ color: theme.colors.surface }}>Take Action </Text>
          </TouchableOpacity>
        }
      </View>

      <Modal
        animationType="fade"
        transparent={true}
        visible={showModal}
        onRequestClose={() => setShowModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.overlay}
        >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={styles.centeredView}>
              <View style={styles.modalContainer}>
                <Text style={styles.title}>
                  Select A Device
                </Text>

                <ScrollView
                  contentContainerStyle={styles.scrollContent}
                  keyboardShouldPersistTaps="handled"
                >
                  <View style={styles.pickerContainer}>
                    <Picker
                      selectedValue={status}
                      onValueChange={setStatus}
                      style={styles.pickerText}

                    >
                      <Picker.Item
                        label="Select status"
                        value={""}
                      />
                      {
                        alert.status !== "ACKNOWLEDGED" &&
                        <Picker.Item
                          label="Acknowledge"
                          value={"ACKNOWLEDGED"}
                        />
                      }
                      <Picker.Item
                        label="Resolved"
                        value={"RESOLVED"}
                      />
                    </Picker>
                  </View>


                  <View style={styles.buttons}>
                    <TouchableOpacity
                      onPress={() => setShowModal(false)}
                    >
                      <Text style={styles.cancel}>
                        Cancel
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.saveBtn}
                      onPress={handleSave}
                    >
                      <Text style={styles.saveText}>
                        Update
                      </Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.primary,
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },

  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },

  badgeText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 12,
  },

  pondNameContainer: {
    alignSelf: "flex-start",
    backgroundColor: theme.colors.background,
    padding: 8,
    borderRadius: 16,
    marginLeft: "auto"
  },
  pondName: {
    color: theme.colors.surface,
    textTransform: "uppercase",
    textIndent: "wide",
    fontSize: 10,
    letterSpacing: 2
  },

  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10
  },
  actionButton: {
    backgroundColor: theme.colors.accent,
    padding: 6,
    borderRadius: 16
  },
  disabledText: {
    backgroundColor: "#d97b17",
    padding: 6,
    borderRadius: 16
  },
  alert: {
    color: theme.colors.surface,
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
  },

  recommendation: {
    color: theme.colors.surface,
    opacity: 0.8,
    lineHeight: 20,
  },
  textStyle: {
    color: theme.colors.surface,
    fontWeight: 'bold'
  },
  overlay: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "#00000088",
  },

  centeredView: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
  modalContainer: {
    width: "100%",
    maxHeight: "90%",
    backgroundColor: theme.colors.primary,
    borderRadius: 20,
    padding: 20,
  },

  pickerContainer: {
    backgroundColor: "#fff",
    borderRadius: 10,
    marginBottom: 12,
    borderColor: "#dcdcdc"
  },
  pickerText: { 
    color: theme.colors.primary,
    fontWeight: "bold" 
  },
  scrollContent: {
    paddingBottom: 10,
  },

  title: {
    fontSize: 22,
    fontWeight: "700",
    color: theme.colors.surface,
    marginBottom: 20,
  },

  row: {
    flexDirection: "row",
    gap: 8,
  },

  buttons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 24,
  },

  cancel: {
    color: "#F44336",
    fontWeight: "700",
  },

  saveBtn: {
    backgroundColor: theme.colors.background,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },

  saveText: {
    color: "#fff",
    fontWeight: "700",
  },
});