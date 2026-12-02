import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { auth } from "../firebase";
import {
  createBookRequest,
  getMyListings,
  getSellerProfile,
} from "../services/bookService";

export default function BookDetailsScreen({ route }) {
  const book = route.params?.book;

  const [myBooks, setMyBooks] = useState([]);
  const [seller, setSeller] = useState({ name: "Student", email: "" });
  const [selectedOfferId, setSelectedOfferId] = useState("");
  const [requestType, setRequestType] = useState(
    book?.listingType === "exchange" ? "exchange" : "sale",
  );
  const [loadingBooks, setLoadingBooks] = useState(false);
  const [sending, setSending] = useState(false);

  const isOwner = auth.currentUser?.uid === book?.ownerId;
  const isAvailable = book?.status === "available";

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadDetails() {
        if (!book) return;

        try {
          const profile = await getSellerProfile(book);
          if (active) setSeller(profile);
        } catch {
          // Seller name from the listing remains available.
        }

        if (isOwner) return;

        setLoadingBooks(true);

        try {
          const listings = await getMyListings();
          if (active) {
            const availableBooks = listings.filter(
              (item) => item.status === "available" && item.id !== book.id,
            );
            setMyBooks(availableBooks);

            if (availableBooks.length > 0) {
              setSelectedOfferId((previous) =>
                availableBooks.some((item) => item.id === previous)
                  ? previous
                  : availableBooks[0].id,
              );
            } else {
              setSelectedOfferId("");
            }
          }
        } catch (error) {
          if (active) {
            Alert.alert(
              "Could not load your books",
              error.message || "Please try again.",
            );
          }
        } finally {
          if (active) setLoadingBooks(false);
        }
      }

      loadDetails();

      return () => {
        active = false;
      };
    }, [book?.id, isOwner]),
  );

  if (!book) {
    return (
      <View style={styles.center}>
        <Text style={styles.heading}>Book not found.</Text>
      </View>
    );
  }

  const canBuy = book.listingType === "sale" || book.listingType === "both";
  const canExchange =
    book.listingType === "exchange" || book.listingType === "both";

  const selectedOffer = myBooks.find((item) => item.id === selectedOfferId);

  const handleRequest = async () => {
    if (sending) return;

    if (requestType === "exchange" && !selectedOffer) {
      Alert.alert(
        "Choose a book",
        "You need an available book of your own to offer.",
      );
      return;
    }

    setSending(true);

    try {
      await createBookRequest(
        book,
        requestType,
        requestType === "exchange" ? selectedOffer : null,
      );

      Alert.alert(
        "Request sent",
        requestType === "exchange"
          ? `Your offer of "${selectedOffer.title}" has been sent to the owner. Your offered book is reserved while the request is pending.`
          : "Your request has been sent to the book owner.",
        [
          {
            text: "OK",
            onPress: () => {
              if (requestType === "exchange") {
                setMyBooks((current) =>
                  current.filter((item) => item.id !== selectedOffer.id),
                );
                setSelectedOfferId("");
              }
            },
          },
        ],
      );
    } catch (error) {
      Alert.alert("Request failed", error.message || "Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.coverContainer}>
        {book.imageUrl ? (
          <Image
            source={{ uri: book.imageUrl }}
            style={styles.cover}
            resizeMode="contain"
          />
        ) : (
          <View style={[styles.cover, styles.coverPlaceholder]}>
            <Text style={styles.coverIcon}>📚</Text>
            <Text style={styles.muted}>No cover image</Text>
          </View>
        )}
      </View>

      <View style={styles.titleRow}>
        <View style={styles.flex}>
          <Text style={styles.title}>{book.title}</Text>
          <Text style={styles.author}>By {book.author}</Text>
        </View>
        <View style={styles.conditionBadge}>
          <Text style={styles.conditionText}>{book.condition || "Good"}</Text>
        </View>
      </View>

      <View style={styles.priceCard}>
        <Text style={styles.priceLabel}>
          {book.listingType === "exchange"
            ? "OWNER WANTS AN EXCHANGE"
            : book.listingType === "both"
              ? "SALE OR EXCHANGE"
              : "SELLING PRICE"}
        </Text>
        <Text style={styles.price}>
          {book.listingType === "exchange"
            ? "Swap for your book"
            : `₹${Number(book.price || 0)}`}
        </Text>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.sectionTitle}>Book information</Text>
        <InfoRow label="Subject" value={book.subject || "General"} />
        <InfoRow label="Semester" value={book.semester || "Not specified"} />
        <InfoRow label="Condition" value={book.condition || "Good"} />
        <InfoRow
          label="Listing"
          value={
            book.listingType === "both"
              ? "Sale and exchange"
              : book.listingType === "exchange"
                ? "Exchange"
                : "For sale"
          }
        />
        <InfoRow label="Status" value={book.status || "Unknown"} />
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.sectionTitle}>Description</Text>
        <Text style={styles.description}>
          {book.description?.trim() || "The owner has not added a description."}
        </Text>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.sectionTitle}>Listed by</Text>
        <Text style={styles.sellerName}>
          {seller.name || book.ownerName || "Student"}
        </Text>
        <Text style={styles.muted}>
          Contact details are not shared in this screen.
        </Text>
      </View>

      {isOwner ? (
        <View style={styles.notice}>
          <Text style={styles.noticeText}>
            This is your listing. Open My Listings to manage it.
          </Text>
        </View>
      ) : !isAvailable ? (
        <View style={styles.notice}>
          <Text style={styles.noticeText}>
            This book is reserved and cannot receive new requests.
          </Text>
        </View>
      ) : (
        <View style={styles.requestCard}>
          <Text style={styles.sectionTitle}>How do you want this book?</Text>

          {canBuy && (
            <TouchableOpacity
              style={[
                styles.optionButton,
                requestType === "sale" && styles.selectedOption,
              ]}
              onPress={() => setRequestType("sale")}
            >
              <Text
                style={[
                  styles.optionTitle,
                  requestType === "sale" && styles.selectedOptionText,
                ]}
              >
                {book.listingType === "both"
                  ? "Buy this book"
                  : "Request this book"}
              </Text>
              <Text
                style={[
                  styles.optionDescription,
                  requestType === "sale" && styles.selectedOptionText,
                ]}
              >
                {`Listed price: ₹${Number(book.price || 0)}`}
              </Text>
            </TouchableOpacity>
          )}

          {canExchange && (
            <TouchableOpacity
              style={[
                styles.optionButton,
                requestType === "exchange" && styles.selectedOption,
              ]}
              onPress={() => setRequestType("exchange")}
            >
              <Text
                style={[
                  styles.optionTitle,
                  requestType === "exchange" && styles.selectedOptionText,
                ]}
              >
                Offer a book to swap
              </Text>
              <Text
                style={[
                  styles.optionDescription,
                  requestType === "exchange" && styles.selectedOptionText,
                ]}
              >
                Choose one of your available books.
              </Text>
            </TouchableOpacity>
          )}

          {requestType === "exchange" && (
            <View style={styles.offerSection}>
              <Text style={styles.label}>Select your book to offer</Text>

              {loadingBooks ? (
                <ActivityIndicator color="#3157A4" />
              ) : myBooks.length === 0 ? (
                <Text style={styles.muted}>
                  You have no available books to offer. List a book first.
                </Text>
              ) : (
                myBooks.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      styles.offerBook,
                      selectedOfferId === item.id && styles.selectedOfferBook,
                    ]}
                    onPress={() => setSelectedOfferId(item.id)}
                  >
                    <View style={styles.radioOuter}>
                      {selectedOfferId === item.id && (
                        <View style={styles.radioInner} />
                      )}
                    </View>

                    <View style={styles.flex}>
                      <Text style={styles.offerTitle}>{item.title}</Text>
                      <Text style={styles.muted}>By {item.author}</Text>
                    </View>
                  </TouchableOpacity>
                ))
              )}

              {selectedOffer && (
                <Text style={styles.offerNote}>
                  Your book "{selectedOffer.title}" will be reserved while the
                  owner reviews your request.
                </Text>
              )}
            </View>
          )}

          <TouchableOpacity
            style={[
              styles.requestButton,
              (sending ||
                (requestType === "exchange" &&
                  (!selectedOffer || loadingBooks))) &&
                styles.disabledButton,
            ]}
            onPress={handleRequest}
            disabled={
              sending ||
              (requestType === "exchange" && (!selectedOffer || loadingBooks))
            }
          >
            {sending ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.requestButtonText}>
                {requestType === "exchange"
                  ? "Send Exchange Offer"
                  : "Send Purchase Request"}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

function InfoRow({ label, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F7FC" },
  content: { padding: 16, paddingBottom: 35 },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F7FC",
  },
  coverContainer: {
    backgroundColor: "#E9EEFA",
    borderRadius: 18,
    alignItems: "center",
    padding: 12,
    marginBottom: 18,
  },
  cover: { width: "100%", height: 240, borderRadius: 10 },
  coverPlaceholder: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E9EEFA",
  },
  coverIcon: { fontSize: 55, marginBottom: 8 },
  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 16,
  },
  flex: { flex: 1 },
  title: { color: "#243B6B", fontSize: 24, fontWeight: "bold" },
  author: { color: "#70798D", fontSize: 14, marginTop: 6 },
  conditionBadge: {
    backgroundColor: "#E1E9FC",
    borderRadius: 7,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  conditionText: { color: "#3157A4", fontSize: 11, fontWeight: "bold" },
  priceCard: {
    backgroundColor: "#243B6B",
    borderRadius: 14,
    padding: 18,
    marginBottom: 14,
  },
  priceLabel: {
    color: "#D7E2FF",
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  price: { color: "#FFFFFF", fontSize: 25, fontWeight: "bold", marginTop: 6 },
  infoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: "#E7EAF2",
  },
  sectionTitle: {
    color: "#243B6B",
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F2F7",
  },
  infoLabel: { color: "#70798D", fontSize: 13 },
  infoValue: {
    color: "#243B6B",
    fontSize: 13,
    fontWeight: "600",
    flexShrink: 1,
    textAlign: "right",
  },
  description: { color: "#525E74", lineHeight: 21, fontSize: 14 },
  sellerName: { color: "#243B6B", fontSize: 15, fontWeight: "bold" },
  muted: { color: "#7B8498", fontSize: 12, lineHeight: 18 },
  notice: {
    backgroundColor: "#E9EEFA",
    borderRadius: 12,
    padding: 15,
    marginTop: 5,
  },
  noticeText: { color: "#3157A4", lineHeight: 20, fontWeight: "600" },
  requestCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginTop: 3,
    borderWidth: 1,
    borderColor: "#E7EAF2",
  },
  optionButton: {
    borderWidth: 1,
    borderColor: "#DCE3F0",
    borderRadius: 11,
    padding: 13,
    marginBottom: 9,
  },
  selectedOption: {
    backgroundColor: "#3157A4",
    borderColor: "#3157A4",
  },
  optionTitle: { color: "#243B6B", fontWeight: "bold", fontSize: 14 },
  optionDescription: { color: "#70798D", fontSize: 12, marginTop: 5 },
  selectedOptionText: { color: "#FFFFFF" },
  offerSection: { marginTop: 8, marginBottom: 12 },
  label: {
    color: "#243B6B",
    fontWeight: "bold",
    fontSize: 13,
    marginBottom: 9,
  },
  offerBook: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E0E5EF",
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    gap: 10,
  },
  selectedOfferBook: {
    borderColor: "#3157A4",
    backgroundColor: "#F0F4FF",
  },
  radioOuter: {
    width: 19,
    height: 19,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#3157A4",
    alignItems: "center",
    justifyContent: "center",
  },
  radioInner: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#3157A4",
  },
  offerTitle: { color: "#243B6B", fontWeight: "bold", fontSize: 13 },
  offerNote: {
    color: "#8A5B12",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },
  requestButton: {
    backgroundColor: "#3157A4",
    borderRadius: 11,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 6,
  },
  requestButtonText: { color: "#FFFFFF", fontSize: 14, fontWeight: "bold" },
  disabledButton: { opacity: 0.5 },
  heading: { color: "#243B6B", fontWeight: "bold", fontSize: 20 },
});
