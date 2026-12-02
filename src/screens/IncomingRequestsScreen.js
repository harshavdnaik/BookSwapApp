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

import {
  getIncomingRequests,
  updateRequestStatus,
} from "../services/bookService";

export default function IncomingRequestsScreen() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const loadRequests = useCallback(async () => {
    try {
      setLoading(true);

      const data = await getIncomingRequests();
      setRequests(data);
    } catch (error) {
      Alert.alert(
        "Error",
        error.message || "Could not load incoming requests.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadRequests();
    }, [loadRequests]),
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

  const respondToRequest = (request, decision) => {
    if (!request?.id || typeof request.id !== "string") {
      Alert.alert(
        "Request error",
        "The request ID is missing. Refresh the page and try again.",
      );
      return;
    }

    if (processingId) {
      return;
    }

    const action = decision === "accepted" ? "accept" : "reject";

    Alert.alert(
      `${action.charAt(0).toUpperCase()}${action.slice(1)} request`,
      `Are you sure you want to ${action} this request?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: action.charAt(0).toUpperCase() + action.slice(1),
          onPress: async () => {
            try {
              setProcessingId(request.id);

              await updateRequestStatus(request.id, decision);

              Alert.alert(
                "Success",
                decision === "accepted"
                  ? "Request accepted. Both students can now see each other's email addresses."
                  : "Request rejected.",
              );

              await loadRequests();
            } catch (error) {
              Alert.alert(
                "Error",
                error.message || "Could not update request.",
              );
            } finally {
              setProcessingId(null);
            }
          },
        },
      ],
    );
  };

  const renderRequest = ({ item }) => {
    const accepted = item.status === "accepted";
    const pending = item.status === "pending";
    const exchange = item.requestType === "exchange";
    const processing = processingId === item.id;

    return (
      <View style={styles.card}>
        <Text style={styles.bookTitle}>{item.bookTitle}</Text>

        <Text style={styles.detail}>
          Requested by: {item.requesterName || "Student"}
        </Text>

        <Text style={styles.detail}>
          Request type: {exchange ? "Book Exchange" : "Purchase"}
        </Text>

        {exchange && (
          <View style={styles.offerBox}>
            <Text style={styles.offerLabel}>Book offered in exchange</Text>

            <Text style={styles.offerTitle}>
              {item.offeredBookTitle || "Not available"}
            </Text>
          </View>
        )}

        <View
          style={[
            styles.statusBadge,
            accepted
              ? styles.acceptedBadge
              : item.status === "rejected"
                ? styles.rejectedBadge
                : styles.pendingBadge,
          ]}
        >
          <Text style={styles.statusText}>
            {item.status?.toUpperCase() || "PENDING"}
          </Text>
        </View>

        {pending && (
          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.acceptButton, processing && styles.disabledButton]}
              onPress={() => respondToRequest(item, "accepted")}
              disabled={!!processingId}
            >
              {processing ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Accept</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.rejectButton, processing && styles.disabledButton]}
              onPress={() => respondToRequest(item, "rejected")}
              disabled={!!processingId}
            >
              <Text style={styles.buttonText}>Reject</Text>
            </TouchableOpacity>
          </View>
        )}

        {accepted && (
          <View style={styles.contactBox}>
            <Text style={styles.contactTitle}>Student contact details</Text>

            <Text style={styles.email}>
              {item.contactEmail || "Email unavailable"}
            </Text>

            {!!item.contactEmail && (
              <TouchableOpacity
                style={styles.emailButton}
                onPress={() => openEmail(item.contactEmail)}
              >
                <Text style={styles.emailButtonText}>Email Student</Text>
              </TouchableOpacity>
            )}
          </View>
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
      <Text style={styles.heading}>Incoming Requests</Text>

      <Text style={styles.subtitle}>
        Manage requests received for your books.
      </Text>

      <FlatList
        data={requests}
        keyExtractor={(item, index) => item.id || String(index)}
        renderItem={renderRequest}
        refreshing={loading}
        onRefresh={loadRequests}
        contentContainerStyle={
          requests.length === 0 ? styles.emptyContainer : styles.list
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            You haven't received any requests yet.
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
  offerBox: {
    backgroundColor: "#F1F5F9",
    padding: 12,
    borderRadius: 10,
    marginTop: 8,
  },
  offerLabel: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "600",
  },
  offerTitle: {
    color: "#1E293B",
    fontWeight: "700",
    fontSize: 15,
    marginTop: 4,
  },
  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 12,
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
  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 15,
  },
  acceptButton: {
    flex: 1,
    backgroundColor: "#16A34A",
    padding: 12,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
  },
  rejectButton: {
    flex: 1,
    backgroundColor: "#DC2626",
    padding: 12,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "700",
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
