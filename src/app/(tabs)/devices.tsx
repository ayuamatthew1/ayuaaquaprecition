import Separator from "@/src/components/Saparator";
import { Images } from "@/src/constants/images";
import { useAuth } from "@/src/context/AuthContext";
import { theme } from "@/src/theme/theme";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

type DeviceListing = {
  id: string;
  name: string;
  serialNumber: string;
  firmwareVersion?: string | null;
  listedPrice?: number | null;
  status: string;
  notes?: string | null;
};

type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data?: T;
};

export default function DevicesScreen() {
  const { authenticatedFetch } = useAuth();
  const [listings, setListings] = useState<DeviceListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [purchaseLoading, setPurchaseLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void loadDevices();
  }, []);

  const loadDevices = async () => {
    try {
      setLoading(true);
      setError(null);

      const listingsResponse = await authenticatedFetch("/api/devices/listings");
      console.log("Listing Response", listingsResponse)

      const listingsResult: ApiResponse<DeviceListing[]> = await listingsResponse.json();

      if (!listingsResponse.ok || !listingsResult.success) {
        throw new Error(listingsResult.message ?? "Unable to load available devices.");
      }
      console.log("Devices: ", listingsResult.data)
      setListings(listingsResult.data ?? []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load devices.");
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (deviceId: string) => {
    try {
      setPurchaseLoading(true);
      const response = await authenticatedFetch("/api/devices/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deviceId }),
      });

      const result: ApiResponse<{ id: string; deviceId: string; price: number; status: string; createdAt: string }> = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message ?? "Unable to purchase device.");
      }

      await loadDevices();
    } catch (purchaseError) {
      setError(purchaseError instanceof Error ? purchaseError.message : "Unable to purchase device.");
    } finally {
      setPurchaseLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.pageTitle}>Buy a device to start monitoring </Text>

      <FlatList
        data={listings}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View>
            <View style={styles.imageContainer}>
              <Separator />
              <Image source={Images.device} style={styles.image} />
            </View>
            <Text style={styles.pageTitle}>Available Devices</Text>
            {error ? <Text style={styles.errorText}>{error}</Text> : null}
          </View>

        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.deviceName}>{item.name}</Text>
              <Text style={styles.deviceMeta}>S/N: {item.serialNumber}</Text>
              {
                item.firmwareVersion && (
                  <Text style={styles.deviceMeta}>Firmware Version: {item.firmwareVersion}</Text>
                )
              }
              <Text style={styles.devicePrice}>₦{item.listedPrice?.toLocaleString() ?? "N/A"}</Text>
              {
                item.notes && (
                  <Text style={styles.deviceMeta}>{item.notes}</Text>
                )
              }
            </View>


            <TouchableOpacity
              style={styles.buyButton}
              disabled={purchaseLoading}
              onPress={() => void handlePurchase(item.id)}
            >
              <Text style={styles.buyButtonText}>Buy Now</Text>
            </TouchableOpacity>
          </View>
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={() => <Text style={styles.emptyText}>No devices are available for purchase at the moment.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    padding: 16
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: theme.colors.background,
  },
  pageTitle: {
    fontSize: 30,
    color: theme.colors.surface,
    fontWeight: "900",
    borderBottomColor: theme.colors.surface,
    marginVertical: 16
  },

  card: {
    backgroundColor: theme.colors.primary,
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardContent: {
    flex: 1,
    paddingRight: 12,
  },
  imageContainer: {
    width: "100%",
    backgroundColor: theme.colors.accent2,
    borderRadius: 15,
    padding: 16
  },
  image: {
    width: "100%",
    height: 200, margin: "auto",
    marginBottom: 16,
    borderRadius: 8
  },
  deviceName: {
    color: theme.colors.surface,
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
  },
  deviceMeta: {
    color: theme.colors.text,
    opacity: 0.85,
    marginBottom: 2,
  },
  devicePrice: {
    fontSize: 20,
    color: 'red',
    // borderWidth: 2,
    // borderColor: theme.colors.accent,
  },
  buyButton: {
    backgroundColor: theme.colors.accent,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  buyButtonText: {
    color: theme.colors.surface,
    fontWeight: "700",
  },
  separator: {
    height: 12,
  },
  emptyText: {
    color: theme.colors.text,
    opacity: 0.7,
    textAlign: "center",
    marginVertical: 14,
  },
  errorText: {
    color: theme.colors.errorText,
    marginBottom: 12,
  },
});
