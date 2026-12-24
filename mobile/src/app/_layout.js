import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useFonts, Inter_300Light, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_800ExtraBold } from "@expo-google-fonts/inter";
import { JetBrainsMono_400Regular, JetBrainsMono_500Medium } from "@expo-google-fonts/jetbrains-mono";
import { ClutchProvider, useClutch } from "../lib/store";
import { ToastProvider, Mark, T } from "../components/ui";
import { color } from "../lib/theme";

SplashScreen.preventAutoHideAsync().catch(() => {});

// The animated part of the splash: the coin drops into the C, then the wordmark rises in.
function AnimatedSplash({ onDone }) {
  const coin = useRef(new Animated.Value(0)).current, word = useRef(new Animated.Value(0)).current, out = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.sequence([
      Animated.spring(coin, { toValue: 1, friction: 5, useNativeDriver: true }),
      Animated.timing(word, { toValue: 1, duration: 380, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.delay(450),
      Animated.timing(out, { toValue: 0, duration: 260, useNativeDriver: true }),
    ]).start(onDone);
  }, []);
  return (
    <Animated.View style={[StyleSheet.absoluteFill, st.splash, { opacity: out }]} pointerEvents="none">
      <Animated.View style={{ transform: [{ scale: coin.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }] }}>
        <Mark size={128} tile={color.ink} />
      </Animated.View>
      <Animated.View style={{ opacity: word, transform: [{ translateY: word.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }}>
        <T weight="heavy" style={{ color: color.paper, fontSize: 44, lineHeight: 52, letterSpacing: -2, marginTop: 20 }}>clutch<T weight="heavy" style={{ color: color.lime, fontSize: 44 }}>.</T></T>
        <T mono style={{ color: color.paper, fontSize: 12, letterSpacing: 1.2, textAlign: "center", marginTop: 6 }}>HOLD IT / SKIP IT / STACK IT</T>
      </Animated.View>
    </Animated.View>
  );
}

function Shell() {
  const { d } = useClutch();
  const [splash, setSplash] = useState(true);
  useEffect(() => { if (d.ready) SplashScreen.hideAsync().catch(() => {}); }, [d.ready]);
  return (
    <View style={{ flex: 1, backgroundColor: color.bg }}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.bg } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="item/[id]" options={{ presentation: "card" }} />
        <Stack.Screen name="profile" options={{ presentation: "formSheet", sheetGrabberVisible: true, sheetAllowedDetents: [0.75, 1] }} />
      </Stack>
      {d.ready && splash ? <AnimatedSplash onDone={() => setSplash(false)} /> : null}
    </View>
  );
}

export default function RootLayout() {
  const [loaded] = useFonts({ Inter_300Light, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_800ExtraBold, JetBrainsMono_400Regular, JetBrainsMono_500Medium });
  if (!loaded) return null;
  return (
    <SafeAreaProvider>
      <ClutchProvider>
        <ToastProvider>
          <Shell />
        </ToastProvider>
      </ClutchProvider>
    </SafeAreaProvider>
  );
}

const st = StyleSheet.create({ splash: { backgroundColor: color.indigo, alignItems: "center", justifyContent: "center", zIndex: 100 } });
