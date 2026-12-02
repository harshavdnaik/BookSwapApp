import React, { useState } from "react";

import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { loginUser, resetUserPassword } from "../services/authService";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Missing details", "Enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      await loginUser(email, password);

      // App.js automatically opens Home after successful login.
    } catch (error) {
      const messages = {
        "auth/invalid-credential": "Incorrect email or password.",
        "auth/user-not-found": "No account found for this email.",
        "auth/wrong-password": "Incorrect email or password.",
        "auth/invalid-email": "Enter a valid email address.",
        "auth/network-request-failed": "Check your internet connection.",
        "auth/too-many-requests": "Too many attempts. Please try again later.",
      };

      Alert.alert("Login failed", messages[error.code] || error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      Alert.alert(
        "Email required",
        "Enter your registered email address first.",
      );
      return;
    }

    try {
      setResetLoading(true);

      await resetUserPassword(cleanEmail);

      Alert.alert(
        "Password reset email sent",
        "If an account exists for this email, you will receive a password reset link. Check your inbox and spam folder.",
      );
    } catch (error) {
      const messages = {
        "auth/invalid-email": "Enter a valid email address.",
        "auth/network-request-failed": "Check your internet connection.",
        "auth/too-many-requests": "Too many attempts. Please try again later.",
      };

      Alert.alert(
        "Password reset failed",
        messages[error.code] || error.message,
      );
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.logo}>📚</Text>

        <Text style={styles.title}>Welcome Back!</Text>

        <Text style={styles.subtitle}>
          Sign in to find your next favorite book.
        </Text>

        <Text style={styles.label}>Email address</Text>

        <TextInput
          style={styles.input}
          placeholder="you@example.com"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />

        <Text style={styles.label}>Password</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter your password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity
          style={styles.forgotButton}
          onPress={handleForgotPassword}
          disabled={resetLoading || loading}
        >
          {resetLoading ? (
            <ActivityIndicator color="#3157A4" size="small" />
          ) : (
            <Text style={styles.forgotText}>Forgot Password?</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, (loading || resetLoading) && styles.disabled]}
          onPress={handleLogin}
          disabled={loading || resetLoading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Log In</Text>
          )}
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>New to BookSwap?</Text>

          <Text
            style={styles.link}
            onPress={() => navigation.navigate("Register")}
          >
            Create an account
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F8FC",
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
    paddingVertical: 40,
  },
  logo: {
    fontSize: 52,
    textAlign: "center",
    marginBottom: 12,
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#243B6B",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 15,
    color: "#687386",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 28,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#26334D",
    marginBottom: 7,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDE2EC",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    marginBottom: 18,
  },
  forgotButton: {
    alignSelf: "flex-end",
    marginTop: -9,
    marginBottom: 20,
    paddingVertical: 5,
  },
  forgotText: {
    color: "#3157A4",
    fontSize: 14,
    fontWeight: "700",
  },
  button: {
    backgroundColor: "#3157A4",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  disabled: {
    opacity: 0.65,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 24,
    flexWrap: "wrap",
  },
  footerText: {
    color: "#687386",
  },
  link: {
    color: "#3157A4",
    fontWeight: "bold",
  },
});
