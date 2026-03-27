import { useFonts } from "expo-font";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { onAuthStateChanged, User } from "firebase/auth";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { auth } from "../firebaseConfig";
import "../global.css";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true, // <-- Changed from shouldShowAlert
    shouldShowList: true,   // <-- Changed from shouldShowAlert
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(true);

  const router = useRouter();
  const segments = useSegments();

  const [fontsLoaded, fontError] = useFonts({
    SwitzerRegular: require("../assets/fonts/Switzer-Regular.otf"),
    SwitzerMedium: require("../assets/fonts/Switzer-Medium.otf"),
    SwitzerSemi: require("../assets/fonts/Switzer-Semibold.otf"),
    SwitzerBold: require("../assets/fonts/Switzer-Bold.otf"),
  });

  // 🔥 Listen to Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setInitializing(false);
    });
    return unsubscribe;
  }, []);

  // 📍 Request Permissions on Mount
  useEffect(() => {
    (async () => {
      await Location.requestForegroundPermissionsAsync();
      await Notifications.requestPermissionsAsync();
    })();
  }, []);

  // 🔥 Routing Logic
useEffect(() => {
  // 🛑 Wait for everything to be ready before trying to route
  if (initializing || !fontsLoaded) return;

  const inAuthScreen = segments[0] === "login" || segments[0] === "signup";

  if (!user && !inAuthScreen) {
    router.replace("/login");
  } else if (user && inAuthScreen) {
    router.replace("/(tabs)/dashboard");
  }
}, [user, initializing, fontsLoaded, segments]);

  // Hide splash screen
  useEffect(() => {
    if ((fontsLoaded || fontError) && !initializing) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError, initializing]);

  if ((!fontsLoaded && !fontError) || initializing) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#000" }}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="login" />
        <Stack.Screen name="signup" />
        <Stack.Screen name="(tabs)" />
      </Stack>
    </SafeAreaProvider>
  );
}