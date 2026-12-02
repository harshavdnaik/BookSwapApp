import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { getMyListings, deleteBook } from "../services/bookService";

const STATUS_COLORS = {
  available: "#16803D",
  reserved: "#B7791F",
};

export default function MyListingsScreen({ navigation }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const loadListings = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const data = await getMyListings();
      setBooks(data);
    } catch (error) {
      Alert.alert(
        "Could not load listings",
        error.message || "Please try again.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadListings();
    }, [loadListings]),
  );

  const handleDelete = (book) => {
    Alert.alert(
      "Delete listing?",
      `Are you sure you want to delete "${book.title}"? This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setDeletingId(book.id);

            try {
              await deleteBook(book.id);
              setBooks((current) =>
                current.filter((item) => item.id !== book.id),
              );
              Alert.alert("Deleted", "Your listing has been deleted.");
            } catch (error) {
              Alert.alert(
                "Could not delete listing",
                error.message || "Please try again.",
              );
            } finally {
              setDeletingId(null);
            }
          },
        },
      ],
    );
  };

  const renderBook = ({ item }) => {
    const canManage = item.status === "available";
    const isDeleting = deletingId === item.id;

    return (
      <View style={styles.card}>
        <View style={styles.bookInfo}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.author}>By {item.author}</Text>

          <Text style={styles.meta}>
            {item.listingType === "exchange"
              ? "Exchange"
              : item.listingType === "both"
                ? `Sale / Exchange · ₹${Number(item.price || 0)}`
                : `₹${Number(item.price || 0)}`}
          </Text>

          <Text
            style={[
              styles.status,
              { color: STATUS_COLORS[item.status] || "#6B7280" },
            ]}
          >
            {(item.status || "unknown").toUpperCase()}
          </Text>
        </View>

        <View style={styles.actions}>
          {canManage ? (
            <>
              <TouchableOpacity
                style={styles.editButton}
                onPress={() => navigation.navigate("EditBook", { book: item })}
              >
                <Text style={styles.editText}>Edit</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.deleteButton,
                  isDeleting && styles.disabledButton,
                ]}
                disabled={isDeleting}
                onPress={() => handleDelete(item)}
              >
                <Text style={styles.deleteText}>
                  {isDeleting ? "Deleting..." : "Delete"}
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <Text style={styles.reservedNote}>
              Reserved books cannot be edited or deleted here.
            </Text>
          )}
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#3157A4" />
        <Text style={styles.loadingText}>Loading your listings...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>My Listings</Text>
      <Text style={styles.subtitle}>
        Manage the books you have listed on BookSwap.
      </Text>

      <FlatList
        data={books}
        keyExtractor={(item) => item.id}
        renderItem={renderBook}
        contentContainerStyle={
          books.length === 0 ? styles.emptyContainer : styles.list
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadListings(true)}
          />
        }
        ListEmptyComponent={
          <View style={styles.center}>
            <Text style={styles.emptyIcon}>📚</Text>
            <Text style={styles.emptyTitle}>You have no listings</Text>
            <Text style={styles.emptyText}>
              Add a book from the Home screen to see it here.
            </Text>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => navigation.navigate("AddBook")}
            >
              <Text style={styles.primaryButtonText}>List a Book</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F8FC",
    padding: 16,
  },
  heading: {
    color: "#243B6B",
    fontSize: 25,
    fontWeight: "bold",
  },
  subtitle: {
    color: "#6B7280",
    fontSize: 14,
    marginTop: 5,
    marginBottom: 16,
  },
  list: {
    paddingBottom: 25,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E9F2",
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
  },
  bookInfo: {
    flex: 1,
  },
  title: {
    color: "#243B6B",
    fontSize: 17,
    fontWeight: "bold",
  },
  author: {
    color: "#6B7280",
    fontSize: 13,
    marginTop: 5,
  },
  meta: {
    color: "#3157A4",
    fontSize: 13,
    marginTop: 8,
  },
  status: {
    fontSize: 12,
    fontWeight: "bold",
    marginTop: 9,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 14,
  },
  editButton: {
    backgroundColor: "#3157A4",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 22,
  },
  editText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  deleteButton: {
    backgroundColor: "#FDECEC",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  deleteText: {
    color: "#C53030",
    fontWeight: "bold",
  },
  disabledButton: {
    opacity: 0.5,
  },
  reservedNote: {
    color: "#8A5B12",
    fontSize: 12,
    lineHeight: 18,
  },
  center: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    color: "#6B7280",
  },
  emptyContainer: {
    flexGrow: 1,
  },
  emptyIcon: {
    fontSize: 42,
    marginBottom: 10,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#243B6B",
    textAlign: "center",
  },
  emptyText: {
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 18,
  },
  primaryButton: {
    backgroundColor: "#3157A4",
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 9,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
});
