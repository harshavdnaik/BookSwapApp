import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Linking,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { getMyRequests, releaseOfferedBook } from "../services/bookService";

export default function MyRequestsScreen() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const data = await getMyRequests();
      setRequests(data);
    } catch (error) {
      Alert.alert("Error", error.message || "Could not load your requests.");
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadRequests();
    }, []),
  );

  const openEmail = (email) => {
    if (!email) {
      Alert.alert("Email unavailable", "No email address was found.");
      return;
    }

    Linking.openURL(`mailto:${email}`).catch(() => {
      Alert.alert("Error", "Could not open your email application.");
    });
  };

  const handleRelease = (request) => {
    Alert.alert(
      "Release offered book",
      "Do you want to make your offered book available again?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Release",
          onPress: async () => {
            try {
              await releaseOfferedBook(request);
              Alert.alert("Success", "Your offered book is available again.");
              loadRequests();
            } catch (error) {
              Alert.alert("Error", error.message);
            }
          },
        },
      ],
    );
  };

  const renderRequest = ({ item }) => {
    const accepted = item.status === "accepted";
    const rejected = item.status === "rejected";
    const exchange = item.requestType === "exchange";

    return (
      <View style={styles.card}>
        <Text style={styles.bookTitle}>{item.bookTitle}</Text>

        <Text style={styles.detail}>
          Request type: {exchange ? "Book Exchange" : "Purchase"}
        </Text>

        {exchange && (
          <Text style={styles.detail}>
            Your offered book: {item.offeredBookTitle || "Not available"}
          </Text>
        )}

        <Text style={styles.detail}>
          Seller: {item.ownerId ? "Book owner" : "Unknown"}
        </Text>

        <View
          style={[
            styles.statusBadge,
            accepted
              ? styles.acceptedBadge
              : rejected
                ? styles.rejectedBadge
                : styles.pendingBadge,
          ]}
        >
          <Text style={styles.statusText}>
            {item.status?.toUpperCase() || "PENDING"}
          </Text>
        </View>

        {accepted && (
          <View style={styles.contactBox}>
            <Text style={styles.contactTitle}>Seller contact details</Text>
            <Text style={styles.email}>
              {item.contactEmail || "Email unavailable"}
            </Text>

            {!!item.contactEmail && (
              <TouchableOpacity
                style={styles.emailButton}
                onPress={() => openEmail(item.contactEmail)}
              >
                <Text style={styles.emailButtonText}>Email Seller</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {rejected && exchange && item.offeredBookId && (
          <TouchableOpacity
            style={styles.releaseButton}
            onPress={() => handleRelease(item)}
          >
            <Text style={styles.releaseButtonText}>
              Release My Offered Book
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text style={styles.loadingText}>Loading requests...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>My Requests</Text>
      <Text style={styles.subtitle}>Track the books you have requested.</Text>

      <FlatList
        data={requests}
        keyExtractor={(item) => item.id}
        renderItem={renderRequest}
        refreshing={loading}
        onRefresh={loadRequests}
        contentContainerStyle={
          requests.length === 0 ? styles.emptyContainer : styles.list
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            You haven't sent any requests yet.
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F6FA",
    padding: 18,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F6FA",
  },
  loadingText: {
    marginTop: 10,
    color: "#64748B",
  },
  heading: {
    fontSize: 26,
    fontWeight: "800",
    color: "#172554",
    marginTop: 12,
  },
  subtitle: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 5,
    marginBottom: 18,
  },
  list: {
    paddingBottom: 30,
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 17,
    borderRadius: 16,
    marginBottom: 14,
    elevation: 2,
  },
  bookTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1E293B",
    marginBottom: 9,
  },
  detail: {
    color: "#64748B",
    fontSize: 14,
    marginBottom: 6,
  },
  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 8,
  },
  acceptedBadge: {
    backgroundColor: "#DCFCE7",
  },
  rejectedBadge: {
    backgroundColor: "#FEE2E2",
  },
  pendingBadge: {
    backgroundColor: "#FEF3C7",
  },
  statusText: {
    fontWeight: "800",
    fontSize: 11,
    color: "#334155",
  },
  contactBox: {
    marginTop: 15,
    backgroundColor: "#EEF2FF",
    padding: 14,
    borderRadius: 12,
  },
  contactTitle: {
    color: "#3730A3",
    fontSize: 15,
    fontWeight: "800",
    marginBottom: 7,
  },
  email: {
    color: "#1E293B",
    fontSize: 14,
  },
  emailButton: {
    backgroundColor: "#4F46E5",
    padding: 11,
    alignItems: "center",
    borderRadius: 9,
    marginTop: 12,
  },
  emailButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  releaseButton: {
    backgroundColor: "#475569",
    padding: 12,
    alignItems: "center",
    borderRadius: 9,
    marginTop: 14,
  },
  releaseButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    color: "#64748B",
    fontSize: 15,
    textAlign: "center",
  },
});
