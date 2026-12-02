import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { auth } from "../firebase";
import { logoutUser } from "../services/authService";
import { getAvailableBooks } from "../services/bookService";
import BookCard from "../components/BookCard";

const TYPES = [
  { label: "All books", value: "all" },
  { label: "For sale", value: "sale" },
  { label: "Exchange", value: "exchange" },
  { label: "Sale + swap", value: "both" },
];

const CONDITIONS = [
  { label: "All", value: "all" },
  { label: "New", value: "New" },
  { label: "Like New", value: "Like New" },
  { label: "Good", value: "Good" },
  { label: "Acceptable", value: "Acceptable" },
];

function Chip({ label, selected, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

function Shortcut({ icon, title, subtitle, onPress }) {
  return (
    <TouchableOpacity
      style={styles.shortcut}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.shortcutIcon}>
        <Text style={styles.shortcutEmoji}>{icon}</Text>
      </View>
      <Text style={styles.shortcutTitle}>{title}</Text>
      <Text style={styles.shortcutSubtitle}>{subtitle}</Text>
    </TouchableOpacity>
  );
}

export default function HomeScreen({ navigation }) {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [conditionFilter, setConditionFilter] = useState("all");
  const [maxPrice, setMaxPrice] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const loadBooks = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);

    try {
      const results = await getAvailableBooks();
      setBooks(results);
    } catch (error) {
      Alert.alert("Could not load books", error.message || "Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadBooks();
    }, [loadBooks]),
  );

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await logoutUser();
    } catch (error) {
      Alert.alert("Logout failed", error.message || "Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  const filteredBooks = useMemo(() => {
    const term = search.trim().toLowerCase();
    const priceText = maxPrice.trim();
    const parsedMax = priceText === "" ? null : Number(priceText);

    return books.filter((book) => {
      const matchesSearch =
        !term ||
        [book.title, book.author, book.subject, book.semester].some((value) =>
          String(value || "")
            .toLowerCase()
            .includes(term),
        );

      const matchesType =
        typeFilter === "all" || book.listingType === typeFilter;

      const matchesCondition =
        conditionFilter === "all" || book.condition === conditionFilter;

      const matchesPrice =
        parsedMax === null ||
        !Number.isFinite(parsedMax) ||
        parsedMax < 0 ||
        book.listingType === "exchange" ||
        Number(book.price || 0) <= parsedMax;

      return matchesSearch && matchesType && matchesCondition && matchesPrice;
    });
  }, [books, search, typeFilter, conditionFilter, maxPrice]);

  const userName = auth.currentUser?.displayName?.trim() || "Student";
  const firstName = userName.split(/\s+/)[0];

  const header = (
    <View>
      <View style={styles.topBar}>
        <View>
          <Text style={styles.brand}>
            Book<Text style={styles.brandAccent}>Swap</Text>
          </Text>
          <Text style={styles.brandCaption}>YOUR CAMPUS BOOK MARKET</Text>
        </View>

        <TouchableOpacity
          style={styles.profileButton}
          onPress={() => navigation.navigate("Profile")}
          activeOpacity={0.8}
        >
          <Text style={styles.profileInitial}>
            {firstName.charAt(0).toUpperCase()}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.hero}>
        <View style={styles.heroContent}>
          <Text style={styles.greeting}>HEY, {firstName.toUpperCase()} 👋</Text>
          <Text style={styles.heroTitle}>Your next book is here.</Text>
          <Text style={styles.heroSubtitle}>
            Find a good read, save money, or swap with another student.
          </Text>

          <TouchableOpacity
            style={styles.heroButton}
            onPress={() => navigation.navigate("AddBook")}
            activeOpacity={0.85}
          >
            <Text style={styles.heroButtonText}>+ List your book</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.heroIllustration}>
          <Text style={styles.heroEmoji}>📚</Text>
          <Text style={styles.swapEmoji}>↔</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Your BookSwap</Text>
      <View style={styles.shortcutGrid}>
        <Shortcut
          icon="📖"
          title="My Listings"
          subtitle="Manage books"
          onPress={() => navigation.navigate("MyListings")}
        />
        <Shortcut
          icon="🔄"
          title="My Requests"
          subtitle="Track your offers"
          onPress={() => navigation.navigate("MyRequests")}
        />
        <Shortcut
          icon="📬"
          title="Incoming"
          subtitle="Review requests"
          onPress={() => navigation.navigate("IncomingRequests")}
        />
        <Shortcut
          icon="👤"
          title="My Profile"
          subtitle="Student details"
          onPress={() => navigation.navigate("Profile")}
        />
      </View>

      <View style={styles.sectionHeadingRow}>
        <View style={styles.flex}>
          <Text style={styles.sectionTitle}>Discover books</Text>
          <Text style={styles.sectionSubtitle}>
            Find your next textbook or a swap.
          </Text>
        </View>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{filteredBooks.length}</Text>
        </View>
      </View>

      <View style={styles.searchBar}>
        <Text style={styles.searchIcon}>⌕</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search books, authors, subjects..."
          placeholderTextColor="#8C95A7"
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
          returnKeyType="search"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch("")}>
            <Text style={styles.clearSearch}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.filterLabel}>LISTING TYPE</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {TYPES.map((item) => (
          <Chip
            key={item.value}
            label={item.label}
            selected={typeFilter === item.value}
            onPress={() => setTypeFilter(item.value)}
          />
        ))}
      </ScrollView>

      <Text style={styles.filterLabel}>CONDITION</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {CONDITIONS.map((item) => (
          <Chip
            key={item.value}
            label={item.label}
            selected={conditionFilter === item.value}
            onPress={() => setConditionFilter(item.value)}
          />
        ))}
      </ScrollView>

      <TextInput
        style={styles.priceInput}
        placeholder="Optional maximum price (₹)"
        placeholderTextColor="#8C95A7"
        keyboardType="numeric"
        value={maxPrice}
        onChangeText={setMaxPrice}
      />

      <View style={styles.resultsRow}>
        <Text style={styles.resultsTitle}>Available right now</Text>
        <Text style={styles.resultsSubtitle}>
          {filteredBooks.length} {filteredBooks.length === 1 ? "book" : "books"}
        </Text>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3157A4" />
        <Text style={styles.loadingText}>Finding books for you...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredBooks}
        keyExtractor={(item) => item.id}
        numColumns={2}
        renderItem={({ item }) => (
          <BookCard
            book={item}
            onPress={() => navigation.navigate("BookDetails", { book: item })}
          />
        )}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🔎</Text>
            <Text style={styles.emptyTitle}>No matching books</Text>
            <Text style={styles.emptySubtitle}>
              Try another search or change the filters.
            </Text>
            <TouchableOpacity
              style={styles.resetButton}
              onPress={() => {
                setSearch("");
                setTypeFilter("all");
                setConditionFilter("all");
                setMaxPrice("");
              }}
            >
              <Text style={styles.resetButtonText}>Clear filters</Text>
            </TouchableOpacity>
          </View>
        }
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={
          filteredBooks.length > 0 ? styles.bookColumns : undefined
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadBooks(true)}
            tintColor="#3157A4"
          />
        }
      />

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={handleLogout}
        disabled={loggingOut}
      >
        <Text style={styles.logoutText}>
          {loggingOut ? "Logging out..." : "Log out"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F7FC" },
  listContent: { paddingHorizontal: 12, paddingTop: 12, paddingBottom: 90 },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 4,
    paddingTop: 20,
    marginBottom: 15,
  },
  brand: {
    fontSize: 29,
    fontWeight: "900",
    color: "#243B6B",
    letterSpacing: -1,
  },
  brandAccent: { color: "#557BE8" },
  brandCaption: {
    color: "#8992A5",
    fontSize: 9,
    fontWeight: "bold",
    letterSpacing: 1.3,
    marginTop: 1,
  },
  profileButton: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: "#DFE8FF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  profileInitial: { color: "#3157A4", fontWeight: "bold", fontSize: 18 },
  hero: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#243B6B",
    borderRadius: 20,
    padding: 17,
    marginBottom: 22,
    overflow: "hidden",
  },
  heroContent: { flex: 1, paddingRight: 3 },
  greeting: {
    color: "#BFCFFF",
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 23,
    fontWeight: "bold",
    lineHeight: 28,
    marginTop: 8,
  },
  heroSubtitle: {
    color: "#D7E0F7",
    fontSize: 11,
    lineHeight: 17,
    marginTop: 7,
  },
  heroButton: {
    alignSelf: "flex-start",
    backgroundColor: "#FFFFFF",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginTop: 14,
  },
  heroButtonText: { color: "#243B6B", fontWeight: "bold", fontSize: 11 },
  heroIllustration: {
    width: 77,
    height: 105,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#36518B",
    borderRadius: 15,
    marginLeft: 6,
  },
  heroEmoji: { fontSize: 42 },
  swapEmoji: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "bold",
    marginTop: -3,
  },
  sectionTitle: { color: "#243B6B", fontSize: 19, fontWeight: "bold" },
  shortcutGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 12,
    marginBottom: 24,
  },
  shortcut: {
    width: "48.5%",
    backgroundColor: "#FFFFFF",
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#E7EAF2",
    padding: 12,
    marginBottom: 9,
  },
  shortcutIcon: {
    width: 35,
    height: 35,
    borderRadius: 10,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 9,
  },
  shortcutEmoji: { fontSize: 18 },
  shortcutTitle: { color: "#243B6B", fontWeight: "bold", fontSize: 13 },
  shortcutSubtitle: { color: "#8992A5", fontSize: 10, marginTop: 4 },
  sectionHeadingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 13,
  },
  sectionSubtitle: { color: "#8992A5", fontSize: 11, marginTop: 4 },
  flex: { flex: 1 },
  countBadge: {
    backgroundColor: "#E5ECFF",
    borderRadius: 9,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  countText: { color: "#3157A4", fontSize: 12, fontWeight: "bold" },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E4E8F1",
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 15,
  },
  searchIcon: { fontSize: 25, color: "#68758D", marginRight: 7 },
  searchInput: {
    flex: 1,
    paddingVertical: 13,
    fontSize: 12,
    color: "#243B6B",
  },
  clearSearch: { color: "#68758D", padding: 5, fontSize: 15 },
  filterLabel: {
    color: "#8A93A5",
    fontSize: 9,
    fontWeight: "bold",
    letterSpacing: 1,
    marginBottom: 8,
  },
  chipRow: { paddingBottom: 13, gap: 7 },
  chip: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E0E5EF",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  chipSelected: { backgroundColor: "#3157A4", borderColor: "#3157A4" },
  chipText: { color: "#657087", fontSize: 11 },
  chipTextSelected: { color: "#FFFFFF", fontWeight: "bold" },
  priceInput: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E4E8F1",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 12,
    color: "#243B6B",
    marginBottom: 19,
  },
  resultsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 9,
  },
  resultsTitle: { color: "#243B6B", fontSize: 15, fontWeight: "bold" },
  resultsSubtitle: { color: "#8992A5", fontSize: 11 },
  bookColumns: { justifyContent: "space-between" },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#F5F7FC",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: { color: "#70798D", marginTop: 12, fontSize: 13 },
  emptyState: {
    alignItems: "center",
    paddingVertical: 35,
    paddingHorizontal: 20,
  },
  emptyEmoji: { fontSize: 38, marginBottom: 10 },
  emptyTitle: { color: "#243B6B", fontWeight: "bold", fontSize: 17 },
  emptySubtitle: {
    color: "#8992A5",
    fontSize: 12,
    textAlign: "center",
    lineHeight: 19,
    marginTop: 7,
  },
  resetButton: {
    backgroundColor: "#E5ECFF",
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 9,
    marginTop: 14,
  },
  resetButtonText: { color: "#3157A4", fontWeight: "bold", fontSize: 12 },
  logoutButton: {
    position: "absolute",
    bottom: 16,
    right: 16,
    backgroundColor: "#FFFFFF",
    borderColor: "#E0E5EF",
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 15,
    elevation: 3,
  },
  logoutText: { color: "#667085", fontSize: 11, fontWeight: "bold" },
});
