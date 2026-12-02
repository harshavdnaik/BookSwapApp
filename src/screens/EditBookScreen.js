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
import { updateBook } from "../services/bookService";
import { uploadBookImage } from "../services/cloudinaryService";

const CONDITIONS = ["New", "Like New", "Good", "Acceptable"];
const LISTING_TYPES = [
  { label: "For Sale", value: "sale" },
  { label: "Exchange", value: "exchange" },
  { label: "Sale / Exchange", value: "both" },
];

export default function EditBookScreen({ route, navigation }) {
  const book = route.params?.book;

  const [form, setForm] = useState({
    title: book?.title || "",
    author: book?.author || "",
    subject: book?.subject || "",
    semester: book?.semester || "",
    price: String(book?.price ?? ""),
    condition: book?.condition || "Good",
    listingType: book?.listingType || "sale",
    description: book?.description || "",
  });

  const [imageUrl, setImageUrl] = useState(book?.imageUrl || "");
  const [newImageUri, setNewImageUri] = useState("");
  const [saving, setSaving] = useState(false);

  const changeField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const chooseImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission required",
          "Allow photo-library access to choose a book cover.",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [3, 4],
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.length) {
        setNewImageUri(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert("Image error", error.message || "Could not select image.");
    }
  };

  const handleSave = async () => {
    if (saving) return;

    if (!book?.id) {
      Alert.alert("Error", "Book listing information is missing.");
      return;
    }

    if (!form.title.trim() || !form.author.trim()) {
      Alert.alert("Required fields", "Enter both the title and author.");
      return;
    }

    const priceText = form.price.trim();
    const price = priceText === "" ? 0 : Number(priceText);

    if (!Number.isFinite(price) || price < 0) {
      Alert.alert("Invalid price", "Enter a valid non-negative price.");
      return;
    }

    if (form.listingType !== "exchange" && priceText === "") {
      Alert.alert("Price required", "Enter a price for this listing.");
      return;
    }

    setSaving(true);

    try {
      let finalImageUrl = imageUrl;

      if (newImageUri) {
        const uploaded = await uploadBookImage(newImageUri);
        finalImageUrl = uploaded.imageUrl;
      }

      await updateBook(book.id, {
        ...form,
        price,
        imageUrl: finalImageUrl,
      });

      Alert.alert("Success", "Your listing has been updated.", [
        {
          text: "OK",
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error) {
      Alert.alert(
        "Could not update listing",
        error.message || "Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (!book) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Book listing not found.</Text>
      </View>
    );
  }

  const previewUri = newImageUri || imageUrl;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.heading}>Edit Listing</Text>
      <Text style={styles.subtitle}>
        Update the information for your available book.
      </Text>

      <Text style={styles.label}>Book title *</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter book title"
        value={form.title}
        onChangeText={(value) => changeField("title", value)}
      />

      <Text style={styles.label}>Author *</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter author name"
        value={form.author}
        onChangeText={(value) => changeField("author", value)}
      />

      <Text style={styles.label}>Subject</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Computer Networks"
        value={form.subject}
        onChangeText={(value) => changeField("subject", value)}
      />

      <Text style={styles.label}>Semester</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Semester 4"
        value={form.semester}
        onChangeText={(value) => changeField("semester", value)}
      />

      <Text style={styles.label}>Price (₹)</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter price"
        keyboardType="numeric"
        value={form.price}
        onChangeText={(value) => changeField("price", value)}
      />

      <Text style={styles.label}>Condition</Text>
      <View style={styles.choiceContainer}>
        {CONDITIONS.map((condition) => (
          <TouchableOpacity
            key={condition}
            style={[
              styles.choice,
              form.condition === condition && styles.selectedChoice,
            ]}
            onPress={() => changeField("condition", condition)}
          >
            <Text
              style={[
                styles.choiceText,
                form.condition === condition && styles.selectedChoiceText,
              ]}
            >
              {condition}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Listing type</Text>
      <View style={styles.choiceContainer}>
        {LISTING_TYPES.map((type) => (
          <TouchableOpacity
            key={type.value}
            style={[
              styles.choice,
              form.listingType === type.value && styles.selectedChoice,
            ]}
            onPress={() => changeField("listingType", type.value)}
          >
            <Text
              style={[
                styles.choiceText,
                form.listingType === type.value && styles.selectedChoiceText,
              ]}
            >
              {type.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Description</Text>
      <TextInput
        style={[styles.input, styles.descriptionInput]}
        placeholder="Describe the book's condition or edition"
        value={form.description}
        onChangeText={(value) => changeField("description", value)}
        multiline
        textAlignVertical="top"
      />

      <Text style={styles.label}>Book cover</Text>
      {previewUri ? (
        <Image source={{ uri: previewUri }} style={styles.cover} />
      ) : (
        <View style={[styles.cover, styles.coverPlaceholder]}>
          <Text style={styles.placeholderText}>No cover image</Text>
        </View>
      )}

      <TouchableOpacity style={styles.imageButton} onPress={chooseImage}>
        <Text style={styles.imageButtonText}>
          {previewUri ? "Change Cover Image" : "Choose Cover Image"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.saveButton, saving && styles.disabledButton]}
        onPress={handleSave}
        disabled={saving}
      >
        {saving ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.saveButtonText}>Save Changes</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F8FC",
  },
  content: {
    padding: 18,
    paddingBottom: 40,
  },
  heading: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#243B6B",
  },
  subtitle: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 5,
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#243B6B",
    marginTop: 14,
    marginBottom: 7,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DCE3F0",
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: "#243B6B",
  },
  descriptionInput: {
    height: 100,
  },
  choiceContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  choice: {
    paddingVertical: 9,
    paddingHorizontal: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DCE3F0",
    borderRadius: 9,
  },
  selectedChoice: {
    backgroundColor: "#3157A4",
    borderColor: "#3157A4",
  },
  choiceText: {
    color: "#526078",
    fontSize: 12,
  },
  selectedChoiceText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  cover: {
    width: 145,
    height: 185,
    borderRadius: 10,
    alignSelf: "center",
    backgroundColor: "#E5EAF7",
  },
  coverPlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderText: {
    color: "#6B7280",
  },
  imageButton: {
    marginTop: 12,
    paddingVertical: 12,
    borderRadius: 9,
    backgroundColor: "#E5EAF7",
    alignItems: "center",
  },
  imageButtonText: {
    color: "#3157A4",
    fontWeight: "bold",
  },
  saveButton: {
    marginTop: 24,
    backgroundColor: "#3157A4",
    borderRadius: 10,
    padding: 15,
    alignItems: "center",
    minHeight: 50,
    justifyContent: "center",
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 15,
  },
  disabledButton: {
    opacity: 0.6,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F7F8FC",
    padding: 20,
  },
  errorText: {
    color: "#C53030",
  },
});
