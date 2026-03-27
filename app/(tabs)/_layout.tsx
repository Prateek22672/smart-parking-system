import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { Tabs } from "expo-router";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from "react-native";

const TabButton = ({
  name,
  label,
  focused,
  isDark,
  onPress,
  onLongPress,
}: {
  name: string;
  label: string;
  focused: boolean;
  isDark: boolean;
  onPress: () => void;
  onLongPress: () => void;
}) => {
  const scale = useRef(new Animated.Value(1)).current;
  const pillWidth = useRef(new Animated.Value(focused ? 1 : 0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(scale, { toValue: focused ? 1.15 : 0.95, duration: 110, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 4, tension: 200, useNativeDriver: true }),
    ]).start();

    Animated.spring(pillWidth, {
      toValue: focused ? 1 : 0,
      friction: 6,
      tension: 180,
      useNativeDriver: false,
    }).start();
  }, [focused]);

  const iconName: any = focused ? name : `${name}-outline`;
  const activeBg = isDark ? "#FFFFFF" : "#000000";
  const activeText = isDark ? "#000000" : "#FFFFFF";
  const inactiveIcon = isDark ? "#6B7280" : "#9CA3AF";

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={styles.tabButton}
      android_ripple={{ color: "transparent" }}
    >
      <Animated.View
        style={[
          styles.pillContainer,
          focused && {
            backgroundColor: activeBg,
            shadowColor: activeBg,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: isDark ? 0.4 : 0.25,
            shadowRadius: 10,
            elevation: 6,
          },
          { transform: [{ scale }] },
        ]}
      >
        <Ionicons
          name={iconName}
          size={21}
          color={focused ? activeText : inactiveIcon}
        />
        <Animated.View
          style={{
            overflow: "hidden",
            maxWidth: pillWidth.interpolate({ inputRange: [0, 1], outputRange: [0, 68] }),
            opacity: pillWidth,
          }}
        >
          <Text style={[styles.pillLabel, { color: activeText }]}>{label}</Text>
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
};

function MonoTabBar({ state, descriptors, navigation }: any) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const barBg = isDark ? "rgba(10,10,10,0.82)" : "rgba(255,255,255,0.82)";
  const accentLine = isDark ? "#FFFFFF" : "#000000";

  return (
    <View style={[styles.barWrapper, { backgroundColor: barBg }]}>
      <BlurView
        tint={isDark ? "dark" : "light"}
        intensity={90}
        style={StyleSheet.absoluteFill}
      />
      {/* Monochrome top accent */}
      <View style={[styles.topAccent, { backgroundColor: accentLine }]} />

      <View style={styles.barRow}>
        {state.routes.map((route: any, index: number) => {
          const focused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
          };
          const onLongPress = () =>
            navigation.emit({ type: "tabLongPress", target: route.key });

          const iconMap: Record<string, string> = {
            dashboard: "home",
            slots: "car",
            insights: "pie-chart",
            profile: "person",
          };
          const labelMap: Record<string, string> = {
            dashboard: "Home",
            slots: "Park",
            insights: "Traffic",
            profile: "Me",
          };

          return (
            <TabButton
              key={route.key}
              name={iconMap[route.name] ?? "ellipse"}
              label={labelMap[route.name] ?? route.name}
              focused={focused}
              isDark={isDark}
              onPress={onPress}
              onLongPress={onLongPress}
            />
          );
        })}
      </View>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <MonoTabBar {...props} />}
    >
      <Tabs.Screen name="dashboard" />
      <Tabs.Screen name="slots" />
      <Tabs.Screen name="insights" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}

const BAR_HEIGHT = Platform.OS === "ios" ? 82 : 64;
const BOTTOM_PAD = Platform.OS === "ios" ? 24 : 8;

const styles = StyleSheet.create({
  barWrapper: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: BAR_HEIGHT,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.07,
    shadowRadius: 14,
    elevation: 20,
  },
  topAccent: {
    position: "absolute",
    top: 0,
    left: "20%",
    right: "20%",
    height: 2.5,
    borderRadius: 2,
    opacity: 0.5,
  },
  barRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    flex: 1,
    paddingBottom: BOTTOM_PAD,
    paddingTop: 8,
    paddingHorizontal: 8,
  },
  tabButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  pillContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 50,
  },
  pillLabel: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.1,
  },
});