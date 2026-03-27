import { Ionicons } from "@expo/vector-icons";
import { Link, useRouter } from "expo-router";
import { createUserWithEmailAndPassword } from "firebase/auth";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { auth } from "../firebaseConfig";

/* ── Fade-in wrapper ─────────────────────────────────────── */
const FadeIn = ({ delay = 0, children }: { delay?: number; children: React.ReactNode }) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(18)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 480, delay, useNativeDriver: true }),
      Animated.spring(translateY, { toValue: 0, friction: 7, tension: 80, delay, useNativeDriver: true }),
    ]).start();
  }, []);
  return <Animated.View style={{ opacity, transform: [{ translateY }] }}>{children}</Animated.View>;
};

/* ── Input field ─────────────────────────────────────────── */
const InputField = ({
  icon, placeholder, value, onChangeText, secureTextEntry, keyboardType,
}: any) => {
  const [focused, setFocused] = useState(false);
  return (
    <View style={{
      flexDirection: 'row', alignItems: 'center', gap: 12,
      backgroundColor: '#0D0D0D',
      borderWidth: 1,
      borderColor: focused ? '#FFF' : '#1C1C1C',
      borderRadius: 16,
      paddingHorizontal: 16, paddingVertical: 14,
    }}>
      <Ionicons name={icon} size={18} color={focused ? '#FFF' : '#333'} />
      <TextInput
        placeholder={placeholder}
        placeholderTextColor="#2A2A2A"
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize="none"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{ flex: 1, color: '#FFF', fontSize: 14, fontWeight: '600' }}
      />
    </View>
  );
};

/* ── Main Screen ─────────────────────────────────────────── */
export default function SignupScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSignup = async () => {
    if (!email || !password) {
      Alert.alert("Missing Fields", "Please fill in all details.");
      return;
    }
    setLoading(true);
    try {
      await createUserWithEmailAndPassword(auth, email.trim(), password);
      router.replace("/(tabs)/dashboard");
    } catch (e: any) {
      Alert.alert("Signup Error", e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#000', justifyContent: 'center', paddingHorizontal: 24 }}>

      {/* ── Brand mark ── */}
      <FadeIn delay={0}>
        <View style={{ marginBottom: 48 }}>
          <View style={{
            width: 56, height: 56, borderRadius: 18,
            backgroundColor: '#111',
            borderWidth: 1, borderColor: '#1C1C1C',
            alignItems: 'center', justifyContent: 'center',
            marginBottom: 24,
          }}>
            <Ionicons name="person-add-outline" size={26} color="#FFF" />
          </View>
          <Text style={{ color: '#333', fontSize: 10, fontWeight: '800', letterSpacing: 2, marginBottom: 8 }}>
            GITAM SMART PARKING
          </Text>
          <Text style={{ color: '#FFF', fontSize: 34, fontWeight: '900', letterSpacing: -1, lineHeight: 38 }}>
            Create{'\n'}Account
          </Text>
        </View>
      </FadeIn>

      {/* ── Inputs ── */}
      <FadeIn delay={100}>
        <View style={{ gap: 12, marginBottom: 24 }}>
          <InputField
            icon="mail-outline"
            placeholder="University Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />
          <InputField
            icon="lock-closed-outline"
            placeholder="Create Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>
      </FadeIn>

      {/* ── Password hint ── */}
      <FadeIn delay={160}>
        <View style={{
          flexDirection: 'row', alignItems: 'center', gap: 8,
          marginBottom: 28, paddingHorizontal: 4,
        }}>
          <Ionicons name="information-circle-outline" size={13} color="#2A2A2A" />
          <Text style={{ color: '#2A2A2A', fontSize: 11, fontWeight: '600' }}>
            Use your @gitam.in email. Minimum 6 characters.
          </Text>
        </View>
      </FadeIn>

      {/* ── Sign up button ── */}
      <FadeIn delay={200}>
        <TouchableOpacity
          onPress={handleSignup}
          disabled={loading}
          activeOpacity={0.85}
          style={{
            backgroundColor: '#FFF',
            paddingVertical: 17,
            borderRadius: 16,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 32,
            shadowColor: '#FFF',
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.1,
            shadowRadius: 20,
            elevation: 8,
          }}
        >
          {loading ? (
            <ActivityIndicator color="#000" />
          ) : (
            <Text style={{ color: '#000', fontWeight: '900', fontSize: 15, letterSpacing: 0.2 }}>
              Create Account
            </Text>
          )}
        </TouchableOpacity>
      </FadeIn>

      {/* ── Footer ── */}
      <FadeIn delay={260}>
        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 4 }}>
          <Text style={{ color: '#333', fontSize: 13, fontWeight: '600' }}>
            Already have an account?
          </Text>
          <Link href="/login" asChild>
            <TouchableOpacity>
              <Text style={{ color: '#FFF', fontSize: 13, fontWeight: '800' }}>Sign In</Text>
            </TouchableOpacity>
          </Link>
        </View>
      </FadeIn>

      {/* ── Bottom watermark ── */}
      <FadeIn delay={320}>
        <Text style={{
          position: 'absolute',
          bottom: 48,
          alignSelf: 'center',
          color: '#1A1A1A',
          fontSize: 10,
          fontWeight: '800',
          letterSpacing: 2,
        }}>
          GITAM UNIVERSITY · VIZAG
        </Text>
      </FadeIn>
    </View>
  );
}