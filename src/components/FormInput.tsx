import { theme } from "@/src/theme/theme";
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";

interface Props extends TextInputProps {
  label: string;
  error?: string;
  labelColor?: string
}

export default function FormInput({
  label,
  error,
  labelColor = theme.colors.primary,
  ...props
}: Props) {
  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: labelColor }]}>{label}</Text>
      <TextInput
        placeholderTextColor="#888"
        style={[
          styles.input,
          error && styles.errorBorder,
        ]}
        {...props}
      />

      {!!error && (
        <Text style={styles.error}>{error}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 18,
  },

  label: {
    marginBottom: 8,
    fontWeight: "600",
    color: theme.colors.primary,
  },

  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    color: theme.colors.primary,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 15,
    fontSize: 15,
  },

  errorBorder: {
    borderColor: "#e53935",
  },

  error: {
    marginTop: 5,
    color: "#e53935",
    fontSize: 12,
  },
});