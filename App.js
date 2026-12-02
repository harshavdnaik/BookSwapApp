import React, { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./src/firebase";

import LoginScreen from "./src/screens/LoginScreen";
import RegisterScreen from "./src/screens/RegisterScreen";
import HomeScreen from "./src/screens/HomeScreen";
import AddBookScreen from "./src/screens/AddBookScreen";
import BookDetailsScreen from "./src/screens/BookDetailsScreen";
import MyRequestsScreen from "./src/screens/MyRequestsScreen";
import IncomingRequestsScreen from "./src/screens/IncomingRequestsScreen";
import ProfileScreen from "./src/screens/ProfileScreen";
import MyListingsScreen from "./src/screens/MyListingsScreen";
import EditBookScreen from "./src/screens/EditBookScreen";

const Stack = createNativeStackNavigator();

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setCheckingAuth(false);
    });

    return unsubscribe;
  }, []);

  if (checkingAuth) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3157A4" />
        <Text style={styles.loadingText}>Loading BookSwap...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>

    
      <Stack.Navigator
        key={user ? "authenticated" : "guest"}
        screenOptions={{
          headerStyle: { backgroundColor: "#F7F8FC" },
          headerTintColor: "#243B6B",
          headerTitleStyle: { fontWeight: "bold" },
          contentStyle: { backgroundColor: "#F7F8FC" },
        }}
      >
        {user ? (
          <>
            <Stack.Screen
              name="Home"
              component={HomeScreen}
              options={{ headerShown: false }}
            />

            <Stack.Screen
              name="BookDetails"
              component={BookDetailsScreen}
              options={{ title: "Book Details" }}
            />

            <Stack.Screen
              name="AddBook"
              component={AddBookScreen}
              options={{ title: "List a Book" }}
            />

            <Stack.Screen
              name="MyRequests"
              component={MyRequestsScreen}
              options={{ title: "My Requests" }}
            />

            <Stack.Screen
              name="IncomingRequests"
              component={IncomingRequestsScreen}
              options={{ title: "Incoming Requests" }}
            />

            <Stack.Screen
              name="Profile"
              component={ProfileScreen}
              options={{ title: "My Profile" }}
            />

            <Stack.Screen
              name="MyListings"
              component={MyListingsScreen}
              options={{ title: "My Listings" }}
            />

            <Stack.Screen
              name="EditBook"
              component={EditBookScreen}
              options={{ title: "Edit Listing" }}
            />
          </>
        ) : (
          <>
            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{ headerShown: false }}
            />

            <Stack.Screen
              name="Register"
              component={RegisterScreen}
              options={{ title: "Create Account" }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F7F8FC",
  },
  loadingText: {
    marginTop: 12,
    color: "#3157A4",
    fontSize: 15,
  },
});
