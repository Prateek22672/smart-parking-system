import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import { onValue, ref, update } from 'firebase/database';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { database } from '../../firebaseConfig';
import { useGeofence } from '../../hooks/useGeofence';

/* ── Fade-in wrapper ─────────────────────────────────────── */
const FadeIn = ({ delay = 0, children }: { delay?: number; children: React.ReactNode }) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(16)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 420, delay, useNativeDriver: true }),
      Animated.spring(translateY, { toValue: 0, friction: 7, tension: 80, delay, useNativeDriver: true }),
    ]).start();
  }, []);
  return <Animated.View style={{ opacity, transform: [{ translateY }] }}>{children}</Animated.View>;
};

/* ── Occupancy bar ─────────────────────────────────────────── */
const OccupancyBar = ({ pct }: { pct: number }) => {
  const width = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(width, { toValue: pct, duration: 900, delay: 300, useNativeDriver: false }).start();
  }, [pct]);
  return (
    <View style={{ height: 3, backgroundColor: '#1A1A1A', borderRadius: 2, marginTop: 8, overflow: 'hidden' }}>
      <Animated.View style={{
        height: '100%', borderRadius: 2, backgroundColor: '#FFF',
        width: width.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }),
      }} />
    </View>
  );
};

/* ── Zone row ────────────────────────────────────────────── */
const ZoneRow = ({
  label, sublabel, free, total, pct, isBest,
}: {
  label: string; sublabel: string;
  free: number; total: number; pct: number; isBest: boolean;
}) => (
  <View style={{ marginBottom: 14 }}>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 13 }}>{label}</Text>
        {isBest && (
          <View style={{
            backgroundColor: '#FFF', borderRadius: 4,
            paddingHorizontal: 5, paddingVertical: 2,
          }}>
            <Text style={{ color: '#000', fontSize: 7, fontWeight: '900', letterSpacing: 1 }}>BEST</Text>
          </View>
        )}
        <Text style={{ color: '#333', fontSize: 10 }}>{sublabel}</Text>
      </View>
      <Text style={{ color: '#555', fontSize: 11, fontWeight: '700' }}>
        {free} free · {pct}%
      </Text>
    </View>
    <OccupancyBar pct={pct} />
  </View>
);

/* ── Stat pill ─────────────────────────────────────────────── */
const StatPill = ({ label, value }: { label: string; value: string }) => (
  <View style={{
    flex: 1, backgroundColor: '#111', borderRadius: 18,
    padding: 16, borderWidth: 1, borderColor: '#222',
  }}>
    <Text style={{ color: '#555', fontSize: 9, fontWeight: '800', letterSpacing: 1.5, marginBottom: 6 }}>
      {label}
    </Text>
    <Text style={{ color: '#FFF', fontSize: 15, fontWeight: '700' }}>{value}</Text>
  </View>
);

/* ── Main Screen ─────────────────────────────────────────── */
export default function Dashboard() {
  const router = useRouter();
  const { distance, inCampus } = useGeofence();

  const [activeSlot, setActiveSlot] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Zone stats
  const [cpFree, setCpFree] = useState(0);
  const [cpTotal, setCpTotal] = useState(0);
  const [cpPct, setCpPct] = useState(0);
  const [mtFree, setMtFree] = useState(0);
  const [mtTotal, setMtTotal] = useState(0);
  const [mtPct, setMtPct] = useState(0);
  const [totalFree, setTotalFree] = useState(0);
  const [recommendation, setRecommendation] = useState('—');

  // Re-reads AsyncStorage every time tab is focused
  useFocusEffect(
    useCallback(() => {
      AsyncStorage.getItem('activeSlot').then((s) => {
        setActiveSlot(s ?? null);
        setLoading(false);
      });
    }, [])
  );

  // Firebase real-time listener
  useEffect(() => {
    const unsubscribe = onValue(ref(database, 'parking/slots'), (snap) => {
      if (snap.exists()) {
        const data = snap.val();
        const all = Object.values(data) as any[];

        const cp = all.filter((s) => s.zone === 'CP');
        const mt = all.filter((s) => s.zone === 'MT');

        const cpOcc = cp.filter((s) => s.isOccupied).length;
        const mtOcc = mt.filter((s) => s.isOccupied).length;

        const cpF = cp.length - cpOcc;
        const mtF = mt.length - mtOcc;
        const cpP = cp.length > 0 ? Math.round((cpOcc / cp.length) * 100) : 0;
        const mtP = mt.length > 0 ? Math.round((mtOcc / mt.length) * 100) : 0;

        setCpFree(cpF);
        setCpTotal(cp.length);
        setCpPct(cpP);
        setMtFree(mtF);
        setMtTotal(mt.length);
        setMtPct(mtP);
        setTotalFree(cpF + mtF);
        setRecommendation(cpF >= mtF ? 'Central Parking' : 'Mother Teresa Rd');
      }
    });
    return () => unsubscribe();
  }, []);

  const handleVacate = () => {
    Alert.alert('Vacate Slot?', 'Make this slot available for others?', [
      { text: 'No' },
      {
        text: 'Yes, Vacate',
        style: 'destructive',
        onPress: async () => {
          try {
            await update(ref(database, `parking/slots/${activeSlot}`), { isOccupied: false });
            await AsyncStorage.removeItem('activeSlot');
            setActiveSlot(null);
          } catch {
            Alert.alert('Error', 'Could not vacate.');
          }
        },
      },
    ]);
  };

  if (loading)
    return (
      <View style={{ flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color="#FFF" />
      </View>
    );

  const cpIsBest = cpFree >= mtFree;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#000' }}
      contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 64, paddingBottom: 120 }}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Header ── */}
      <FadeIn delay={0}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
          <View>
            <Text style={{ color: '#333', fontSize: 10, fontWeight: '800', letterSpacing: 2, marginBottom: 4 }}>
              GITAM SMART PARKING
            </Text>
            <Text style={{ color: '#FFF', fontSize: 30, fontWeight: '900', letterSpacing: -0.5 }}>
              Dashboard
            </Text>
          </View>
          <TouchableOpacity style={{
            width: 42, height: 42, borderRadius: 21,
            borderWidth: 1, borderColor: '#222', backgroundColor: '#111',
            alignItems: 'center', justifyContent: 'center',
          }}>
            <Ionicons name="notifications-outline" size={19} color="#FFF" />
          </TouchableOpacity>
        </View>
      </FadeIn>

      {/* ── GPS Status ── */}
      <FadeIn delay={80}>
        <View style={{
          backgroundColor: '#0D0D0D', padding: 14, borderRadius: 16,
          borderWidth: 1, borderColor: '#1C1C1C',
          flexDirection: 'row', alignItems: 'center', marginBottom: 16,
        }}>
          <View style={{
            width: 10, height: 10, borderRadius: 5, marginRight: 12,
            backgroundColor: inCampus ? '#FFF' : '#444',
          }} />
          <View>
            <Text style={{ color: '#E2E8F0', fontWeight: '700', fontSize: 13 }}>
              {inCampus ? '📍 Inside Campus' : 'Outside GITAM'}
            </Text>
            {distance !== null && !inCampus && (
              <Text style={{ color: '#555', fontSize: 11, marginTop: 2 }}>
                {(distance / 1000).toFixed(2)} km away
              </Text>
            )}
          </View>
          <View style={{ marginLeft: 'auto' }}>
            <Text style={{
              color: inCampus ? '#FFF' : '#333', fontSize: 10, fontWeight: '800', letterSpacing: 1,
              borderWidth: 1, borderColor: inCampus ? '#444' : '#222',
              paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6,
            }}>
              {inCampus ? 'LIVE' : 'AWAY'}
            </Text>
          </View>
        </View>
      </FadeIn>

      {/* ── Active / Find Slot Card ── */}
      <FadeIn delay={160}>
        {activeSlot ? (
          <View style={{ backgroundColor: '#FFF', padding: 26, borderRadius: 26, marginBottom: 16 }}>
            <Text style={{ color: '#888', fontWeight: '800', fontSize: 10, letterSpacing: 1.5 }}>
              ACTIVE BOOKING
            </Text>
            <Text style={{ color: '#000', fontSize: 52, fontWeight: '900', letterSpacing: -2, marginTop: 4, lineHeight: 56 }}>
              Slot{'\n'}{activeSlot}
            </Text>
            <View style={{ height: 1, backgroundColor: '#E5E5E5', marginVertical: 18 }} />
            <TouchableOpacity
              onPress={handleVacate}
              style={{ backgroundColor: '#000', padding: 16, borderRadius: 14, alignItems: 'center' }}
            >
              <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 14, letterSpacing: 0.3 }}>
                Vacate Parking Space
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            onPress={() => router.push('/slots')}
            style={{
              backgroundColor: '#0D0D0D', padding: 28, borderRadius: 26,
              alignItems: 'center', borderWidth: 1, borderColor: '#222',
              borderStyle: 'dashed', marginBottom: 16,
            }}
          >
            <View style={{
              width: 56, height: 56, borderRadius: 28,
              backgroundColor: '#1A1A1A', alignItems: 'center', justifyContent: 'center', marginBottom: 12,
            }}>
              <Ionicons name="car-sport" size={26} color="#FFF" />
            </View>
            <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 17, marginBottom: 4 }}>Find a Slot</Text>
            <Text style={{ color: '#444', fontSize: 13 }}>Tap to see available spaces</Text>
          </TouchableOpacity>
        )}
      </FadeIn>

      {/* ── Live Zone Insights ── */}
      <FadeIn delay={240}>
        <View style={{
          backgroundColor: '#0D0D0D', padding: 20, borderRadius: 20,
          borderWidth: 1, borderColor: '#1C1C1C', marginBottom: 16,
        }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <Text style={{ color: '#333', fontWeight: '800', fontSize: 9, letterSpacing: 2 }}>
              LIVE ZONE INSIGHTS
            </Text>
            <Text style={{ color: '#FFF', fontSize: 12, fontWeight: '800' }}>
              {totalFree} free total
            </Text>
          </View>

          <ZoneRow
            label="Central Parking"
            sublabel="· CP"
            free={cpFree}
            total={cpTotal}
            pct={cpPct}
            isBest={cpIsBest}
          />
          <ZoneRow
            label="Mother Teresa Rd"
            sublabel="· MT"
            free={mtFree}
            total={mtTotal}
            pct={mtPct}
            isBest={!cpIsBest}
          />

          <View style={{ height: 1, backgroundColor: '#111', marginBottom: 12 }} />
          <Text style={{ color: '#333', fontSize: 11 }}>
            {totalFree === 0
              ? '⚠ No slots available in either zone'
              : `Head to ${recommendation} — more space available`}
          </Text>
        </View>
      </FadeIn>

      {/* ── Stats Row ── */}
      <FadeIn delay={320}>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <StatPill
            label="CAMPUS TRAFFIC"
            value={
              (cpPct + mtPct) / 2 < 40 ? 'Low' :
              (cpPct + mtPct) / 2 < 70 ? 'Moderate' : 'High'
            }
          />
          <StatPill
            label="RECOMMENDATION"
            value={totalFree === 0 ? 'Zone Full' : recommendation === 'Central Parking' ? 'Use CP' : 'Use MT'}
          />
        </View>
      </FadeIn>
    </ScrollView>
  );
}