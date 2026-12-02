import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function BookCard({ book, onPress }) {
  const isExchange = book.listingType === "exchange";
  const isBoth = book.listingType === "both";

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.88}
    >
      <View style={styles.imageContainer}>
        {book.imageUrl ? (
          <Image
            source={{ uri: book.imageUrl }}
            style={styles.cover}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.cover, styles.placeholder]}>
            <Text style={styles.placeholderIcon}>📚</Text>
            <Text style={styles.placeholderText}>Book cover</Text>
          </View>
        )}

        <View style={styles.typeBadge}>
          <Text style={styles.typeText}>
            {isExchange ? "EXCHANGE" : isBoth ? "SALE + SWAP" : "FOR SALE"}
          </Text>
        </View>
      </View>

      <View style={styles.details}>
        <Text style={styles.title} numberOfLines={2}>
          {book.title}
        </Text>

        <Text style={styles.author} numberOfLines={1}>
          By {book.author}
        </Text>

        <Text style={styles.subject} numberOfLines={1}>
          {book.subject || "General"}
        </Text>

        <View style={styles.bottomRow}>
          <Text style={styles.price}>
            {isExchange ? "Swap" : `₹${Number(book.price || 0)}`}
          </Text>
          <View style={styles.conditionBadge}>
            <Text style={styles.conditionText}>{book.condition || "Good"}</Text>
          </View>
        </View>

        <Text style={styles.viewDetails}>View book →</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    margin: 5,
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E7EAF2",
    elevation: 2,
  },
  imageContainer: {
    position: "relative",
  },
  cover: {
    width: "100%",
    height: 160,
    backgroundColor: "#EEF2FF",
  },
  placeholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderIcon: {
    fontSize: 40,
  },
  placeholderText: {
    color: "#7B8498",
    fontSize: 11,
    marginTop: 5,
  },
  typeBadge: {
    position: "absolute",
    top: 9,
    left: 8,
    backgroundColor: "#FFFFFF",
    paddingVertical: 5,
    paddingHorizontal: 7,
    borderRadius: 6,
  },
  typeText: {
    color: "#3157A4",
    fontWeight: "bold",
    fontSize: 9,
  },
  details: {
    padding: 11,
  },
  title: {
    color: "#243B6B",
    fontWeight: "bold",
    fontSize: 14,
    minHeight: 36,
    lineHeight: 18,
  },
  author: {
    color: "#737C90",
    fontSize: 11,
    marginTop: 4,
  },
  subject: {
    color: "#3157A4",
    fontSize: 11,
    marginTop: 8,
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 5,
    marginTop: 10,
  },
  price: {
    color: "#243B6B",
    fontWeight: "bold",
    fontSize: 15,
  },
  conditionBadge: {
    backgroundColor: "#F0F3F8",
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderRadius: 5,
  },
  conditionText: {
    color: "#667085",
    fontSize: 10,
  },
  viewDetails: {
    color: "#3157A4",
    fontSize: 12,
    fontWeight: "bold",
    marginTop: 11,
  },
});
