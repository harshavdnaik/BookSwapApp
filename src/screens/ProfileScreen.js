import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { getMyProfile, saveMyProfile } from "../services/profileService";

export default function ProfileScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [college, setCollege] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);

    try {
      const profile = await getMyProfile();
      setName(profile.name);
      setEmail(profile.email);
      setCollege(profile.college);
    } catch (error) {
      Alert.alert(
        "Could not load profile",
        error.message || "Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [loadProfile]),
  );

  const handleSave = async () => {
    if (saving) return;

    setSaving(true);

    try {
      const updated = await saveMyProfile({ name, college });
      setName(updated.name);
      setEmail(updated.email);
      setCollege(updated.college);
      Alert.alert("Success", "Your profile has been updated.");
    } catch (error) {
      Alert.alert(
        "Could not save profile",
        error.message || "Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#3157A4" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>
          {(name.trim().charAt(0) || "S").toUpperCase()}
        </Text>
      </View>

      <Text style={styles.heading}>My Profile</Text>
      <Text style={styles.subtitle}>Keep your student details up to date.</Text>

      <Text style={styles.label}>Full name</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your name"
        value={name}
        onChangeText={setName}
        maxLength={80}
      />

      <Text style={styles.label}>Email address</Text>
      <TextInput
        style={[styles.input, styles.readOnlyInput]}
        value={email}
        editable={false}
        keyboardType="email-address"
      />
      <Text style={styles.helper}>
        Email is managed by your sign-in account.
      </Text>

      <Text style={styles.label}>College / University</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your college"
        value={college}
        onChangeText={setCollege}
        maxLength={150}
      />

      <TouchableOpacity
        style={[styles.saveButton, saving && styles.disabledButton]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={styles.saveButtonText}>
          {saving ? "Saving..." : "Save Profile"}
        </Text>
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
    padding: 22,
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F7F8FC",
  },
  loadingText: {
    marginTop: 12,
    color: "#6B7280",
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: "#DCE6FF",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginTop: 12,
  },
  avatarText: {
    fontSize: 34,
    fontWeight: "bold",
    color: "#3157A4",
  },
  heading: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#243B6B",
    textAlign: "center",
    marginTop: 15,
  },
  subtitle: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
    marginTop: 6,
    marginBottom: 26,
  },
  label: {
    color: "#243B6B",
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 7,
    marginTop: 13,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DCE3F0",
    borderRadius: 10,
    padding: 13,
    color: "#243B6B",
    fontSize: 15,
  },
  readOnlyInput: {
    backgroundColor: "#EEF1F7",
    color: "#6B7280",
  },
  helper: {
    color: "#6B7280",
    fontSize: 11,
    marginTop: 5,
  },
  saveButton: {
    backgroundColor: "#3157A4",
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 28,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
  },
  disabledButton: {
    opacity: 0.6,
  },
});
