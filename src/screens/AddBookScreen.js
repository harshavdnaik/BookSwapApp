import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { auth } from "../firebase";
import { addBook } from "../services/bookService";
import { uploadBookImage } from "../services/cloudinaryService";

const CONDITIONS = ["New", "Like New", "Good", "Acceptable"];

const LISTING_TYPES = [
  { label: "For Sale", value: "sale" },
  { label: "Exchange", value: "exchange" },
  { label: "Sale or Exchange", value: "both" },
];

export default function AddBookScreen({ navigation }) {
  const [form, setForm] = useState({
    title: "",
    author: "",
    subject: "",
    semester: "",
    price: "",
    condition: "Good",
    listingType: "sale",
    description: "",
  });

  const [imageUri, setImageUri] = useState("");
  const [saving, setSaving] = useState(false);

  function updateField(field, value) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  async function chooseImage() {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [3, 4],
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.length) {
        setImageUri(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert("Image error", "Could not open your photo gallery.");
    }
  }

  async function handleSubmit() {
    if (!form.title.trim() || !form.author.trim()) {
      Alert.alert("Required fields", "Enter the book title and author.");
      return;
    }

    const price = Number(form.price || 0);

    if (!Number.isFinite(price) || price < 0) {
      Alert.alert("Invalid price", "Enter a valid price.");
      return;
    }

    if (form.listingType !== "exchange" && !form.price.trim()) {
      Alert.alert("Price required", "Enter a price for a sale listing.");
      return;
    }

    if (!auth.currentUser) {
      Alert.alert("Login required", "Please log in again.");
      return;
    }

    setSaving(true);

    try {
      let imageUrl = "";

      if (imageUri) {
        const uploaded = await uploadBookImage(imageUri);
        imageUrl = uploaded.imageUrl;
      }

      await addBook({ ...form, price, imageUrl }, auth.currentUser.uid);

      Alert.alert("Success", "Your book has been listed.", [
        {
          text: "OK",
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error) {
      Alert.alert("Could not list book", error.message || "Please try again.");
    } finally {
      setSaving(false);
    }
  }

  function ChoiceButton({ label, selected, onPress }) {
    return (
      <TouchableOpacity
        onPress={onPress}
        style={[styles.choice, selected && styles.choiceSelected]}
      >
        <Text
          style={[styles.choiceText, selected && styles.choiceTextSelected]}
        >
          {label}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.heading}>List Your Book</Text>
      <Text style={styles.subtitle}>
        Help another student find the book they need.
      </Text>

      <TouchableOpacity
        style={styles.imagePicker}
        onPress={chooseImage}
        disabled={saving}
      >
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.preview} />
        ) : (
          <>
            <Text style={styles.imageIcon}>📚</Text>
            <Text style={styles.imageTitle}>Choose Book Image</Text>
            <Text style={styles.hint}>Select a photo from your gallery</Text>
          </>
        )}
      </TouchableOpacity>

      {imageUri ? (
        <TouchableOpacity onPress={chooseImage} disabled={saving}>
          <Text style={styles.changeImage}>Change image</Text>
        </TouchableOpacity>
      ) : null}

      <Text style={styles.label}>Book Title *</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Engineering Mathematics"
        value={form.title}
        onChangeText={(value) => updateField("title", value)}
      />

      <Text style={styles.label}>Author *</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter author name"
        value={form.author}
        onChangeText={(value) => updateField("author", value)}
      />

      <Text style={styles.label}>Subject</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Computer Science"
        value={form.subject}
        onChangeText={(value) => updateField("subject", value)}
      />

      <Text style={styles.label}>Semester</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. 3"
        value={form.semester}
        onChangeText={(value) => updateField("semester", value)}
      />

      <Text style={styles.label}>Price (₹)</Text>
      <TextInput
        style={styles.input}
        placeholder={
          form.listingType === "exchange"
            ? "Optional for exchange"
            : "Enter price"
        }
        value={form.price}
        onChangeText={(value) => updateField("price", value)}
        keyboardType="decimal-pad"
      />

      <Text style={styles.label}>Book Condition</Text>
      <View style={styles.choices}>
        {CONDITIONS.map((condition) => (
          <ChoiceButton
            key={condition}
            label={condition}
            selected={form.condition === condition}
            onPress={() => updateField("condition", condition)}
          />
        ))}
      </View>

      <Text style={styles.label}>Listing Type</Text>
      <View style={styles.choices}>
        {LISTING_TYPES.map((type) => (
          <ChoiceButton
            key={type.value}
            label={type.label}
            selected={form.listingType === type.value}
            onPress={() => updateField("listingType", type.value)}
          />
        ))}
      </View>

      <Text style={styles.label}>Description</Text>
      <TextInput
        style={[styles.input, styles.description]}
        placeholder="Mention edition, notes, or other details"
        value={form.description}
        onChangeText={(value) => updateField("description", value)}
        multiline
        textAlignVertical="top"
      />

      <TouchableOpacity
        style={[styles.submitButton, saving && styles.disabledButton]}
        onPress={handleSubmit}
        disabled={saving}
      >
        {saving ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator color="#FFFFFF" />
            <Text style={styles.submitText}> Uploading and saving...</Text>
          </View>
        ) : (
          <Text style={styles.submitText}>List Book</Text>
        )}
      </TouchableOpacity>

      <Text style={styles.footer}>
        Adding a photo is optional. Your listing will still work without one.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F7F8FC" },
  content: { padding: 20, paddingBottom: 40 },
  heading: { fontSize: 27, fontWeight: "bold", color: "#243B6B" },
  subtitle: { color: "#6B7280", marginTop: 6, marginBottom: 22 },
  imagePicker: {
    minHeight: 175,
    borderWidth: 1.5,
    borderColor: "#B8C8E8",
    borderStyle: "dashed",
    borderRadius: 14,
    backgroundColor: "#EEF3FF",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    marginBottom: 8,
  },
  imageIcon: { fontSize: 38, marginBottom: 8 },
  imageTitle: { fontSize: 16, fontWeight: "bold", color: "#3157A4" },
  hint: { color: "#6B7280", fontSize: 12, marginTop: 5 },
  preview: { width: "100%", height: 220, resizeMode: "contain" },
  changeImage: {
    textAlign: "center",
    color: "#3157A4",
    fontWeight: "600",
    marginBottom: 12,
    marginTop: 4,
  },
  label: {
    color: "#243B6B",
    fontWeight: "600",
    marginTop: 14,
    marginBottom: 7,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D9DFEA",
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 12,
    fontSize: 15,
    color: "#202938",
  },
  choices: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  choice: {
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#D9DFEA",
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
  },
  choiceSelected: { backgroundColor: "#3157A4", borderColor: "#3157A4" },
  choiceText: { color: "#374151", fontSize: 13 },
  choiceTextSelected: { color: "#FFFFFF", fontWeight: "600" },
  description: { minHeight: 95 },
  submitButton: {
    marginTop: 25,
    backgroundColor: "#3157A4",
    padding: 15,
    borderRadius: 11,
    alignItems: "center",
  },
  disabledButton: { opacity: 0.65 },
  submitText: { color: "#FFFFFF", fontWeight: "bold", fontSize: 16 },
  loadingRow: { flexDirection: "row", alignItems: "center" },
  footer: {
    textAlign: "center",
    color: "#6B7280",
    fontSize: 12,
    marginTop: 14,
  },
});
