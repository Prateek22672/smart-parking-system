import { Ionicons } from '@expo/vector-icons';
import { onValue, ref } from 'firebase/database';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, ScrollView, Text, View } from 'react-native';
import { database } from '../../firebaseConfig';
import { useGeofence } from '../../hooks/useGeofence';

interface Slot {
  id: string;
  zone: 'CP' | 'MT';
  type: '2W' | '4W';
  isOccupied: boolean;
}

/* ── Fade-in ─────────────────────────────────────────────── */
const FadeIn = ({ delay = 0, children }: { delay?: number; children: React.ReactNode }) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(14)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 400, delay, useNativeDriver: true }),
      Animated.spring(translateY, { toValue: 0, friction: 7, tension: 90, delay, useNativeDriver: true }),
    ]).start();
  }, []);
  return <Animated.View style={{ opacity, transform: [{ translateY }] }}>{children}</Animated.View>;
};

/* ── Progress bar ────────────────────────────────────────── */
const ProgressBar = ({ pct, delay = 0 }: { pct: number; delay?: number }) => {
  const width = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(width, { toValue: pct, duration: 900, delay, useNativeDriver: false }).start();
  }, [pct]);
  return (
    <View style={{ height: 3, backgroundColor: '#1A1A1A', borderRadius: 2, overflow: 'hidden' }}>
      <Animated.View style={{
        height: '100%', borderRadius: 2,
        backgroundColor: pct > 80 ? '#FFF' : '#444',
        width: width.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }),
      }} />
    </View>
  );
};

/* ── Zone card ───────────────────────────────────────────── */
const ZoneCard = ({
  zoneKey, label, sublabel, total, occupied, free, delay, isBest,
}: {
  zoneKey: string; label: string; sublabel: string;
  total: number; occupied: number; free: number;
  delay: number; isBest: boolean;
}) => {
  const pct = total === 0 ? 0 : Math.round((occupied / total) * 100);
  return (
    <FadeIn delay={delay}>
      <View style={{
        backgroundColor: isBest ? '#FFF' : '#0D0D0D',
        borderWidth: 1, borderColor: isBest ? '#FFF' : '#1C1C1C',
        padding: 18, borderRadius: 20, marginBottom: 12,
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 3 }}>
              <Text style={{ color: isBest ? '#000' : '#FFF', fontWeight: '900', fontSize: 16 }}>{label}</Text>
              {isBest && (
                <View style={{
                  backgroundColor: '#000', borderRadius: 6,
                  paddingHorizontal: 7, paddingVertical: 3,
                }}>
                  <Text style={{ color: '#FFF', fontSize: 8, fontWeight: '800', letterSpacing: 1 }}>BEST</Text>
                </View>
              )}
            </View>
            <Text style={{ color: isBest ? '#666' : '#444', fontSize: 11 }}>{sublabel}</Text>
          </View>
          <View style={{
            borderWidth: 1,
            borderColor: isBest ? '#DDD' : '#222',
            paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10,
            alignItems: 'center',
          }}>
            <Text style={{ color: isBest ? '#000' : '#FFF', fontSize: 18, fontWeight: '900', letterSpacing: -0.5 }}>
              {free}
            </Text>
            <Text style={{ color: isBest ? '#888' : '#444', fontSize: 8, fontWeight: '800', letterSpacing: 1 }}>
              FREE
            </Text>
          </View>
        </View>

        <ProgressBar pct={pct} delay={delay + 200} />

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
          <Text style={{ color: isBest ? '#777' : '#333', fontSize: 10, fontWeight: '700' }}>
            {occupied}/{total} occupied
          </Text>
          <Text style={{ color: isBest ? '#777' : '#333', fontSize: 10, fontWeight: '700' }}>
            {pct}% full
          </Text>
        </View>
      </View>
    </FadeIn>
  );
};

/* ── Recommendation logic ────────────────────────────────── */
function getRecommendation({
  inCampus, distance,
  cpFree, mtFree, cpPct, mtPct, totalPct,
}: {
  inCampus: boolean; distance: number | null;
  cpFree: number; mtFree: number;
  cpPct: number; mtPct: number; totalPct: number;
}) {
  const km = distance !== null ? (distance / 1000).toFixed(1) : '?';
  const bestZone = cpFree >= mtFree ? 'Central Parking' : 'Mother Teresa Rd';
  const bestFree = Math.max(cpFree, mtFree);

  if (!inCampus) {
    if (totalPct > 85) return {
      icon: 'warning-outline' as const, urgent: true,
      title: 'Campus Nearly Full',
      body: `You're ${km} km away and parking is ${totalPct}% full. Leave now or consider carpooling.`,
    };
    if (totalPct > 60) return {
      icon: 'time-outline' as const, urgent: false,
      title: `Leave Soon · ${km} km Away`,
      body: `Parking is ${totalPct}% full. ${bestZone} currently has the most space (${bestFree} free).`,
    };
    return {
      icon: 'navigate-outline' as const, urgent: false,
      title: `${km} km Away · Plenty of Space`,
      body: `Campus is only ${totalPct}% full. ${bestZone} has ${bestFree} free slots — no rush.`,
    };
  }

  // On campus
  if (cpFree === 0 && mtFree === 0) return {
    icon: 'alert-circle-outline' as const, urgent: true,
    title: 'No Slots Available',
    body: 'Both zones are completely full. Check back in a few minutes.',
  };
  if (cpPct < mtPct && cpFree > 0) return {
    icon: 'business-outline' as const, urgent: false,
    title: 'Head to Central Parking',
    body: `CP is only ${cpPct}% full with ${cpFree} free slots — better availability than MT right now.`,
  };
  if (mtPct < cpPct && mtFree > 0) return {
    icon: 'trail-sign-outline' as const, urgent: false,
    title: 'Head to Mother Teresa Rd',
    body: `MT is only ${mtPct}% full with ${mtFree} free slots — better availability than CP right now.`,
  };
  return {
    icon: 'checkmark-circle-outline' as const, urgent: false,
    title: 'Both Zones Available',
    body: `CP has ${cpFree} free and MT has ${mtFree} free. Either zone works — pick the one closer to you.`,
  };
}

/* ── Main ────────────────────────────────────────────────── */
export default function Insights() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const { inCampus, distance } = useGeofence();

  useEffect(() => {
    const unsub = onValue(
      ref(database, 'parking/slots'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.val();
          setSlots(Object.keys(data).map((key) => ({ id: key, ...data[key] })));
        }
        setLoading(false);
      },
      (error) => {
        console.error('[Insights] Firebase read failed:', error);
        setLoading(false);
      }
    );
    return () => unsub();
  }, []);

  if (loading)
    return <View style={{ flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' }}><ActivityIndicator color="#FFF" /></View>;

  // CP stats
  const cpSlots = slots.filter((s) => s.zone === 'CP');
  const cpOcc = cpSlots.filter((s) => s.isOccupied).length;
  const cpFree = cpSlots.length - cpOcc;
  const cpPct = cpSlots.length === 0 ? 0 : Math.round((cpOcc / cpSlots.length) * 100);

  // MT stats
  const mtSlots = slots.filter((s) => s.zone === 'MT');
  const mtOcc = mtSlots.filter((s) => s.isOccupied).length;
  const mtFree = mtSlots.length - mtOcc;
  const mtPct = mtSlots.length === 0 ? 0 : Math.round((mtOcc / mtSlots.length) * 100);

  // Overall
  const totalOcc = cpOcc + mtOcc;
  const totalPct = slots.length === 0 ? 0 : Math.round((totalOcc / slots.length) * 100);
  const totalFree = cpFree + mtFree;

  // 2W / 4W breakdown
  const total2W = slots.filter((s) => s.type === '2W').length;
  const occ2W = slots.filter((s) => s.type === '2W' && s.isOccupied).length;
  const total4W = slots.filter((s) => s.type === '4W').length;
  const occ4W = slots.filter((s) => s.type === '4W' && s.isOccupied).length;

  const rec = getRecommendation({ inCampus, distance, cpFree, mtFree, cpPct, mtPct, totalPct });
  const cpIsBest = cpFree >= mtFree;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#000' }}
      contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 64, paddingBottom: 120 }}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Header ── */}
      <FadeIn delay={0}>
        <View style={{ marginBottom: 28 }}>
          <Text style={{ color: '#333', fontSize: 10, fontWeight: '800', letterSpacing: 2, marginBottom: 4 }}>
            GITAM SMART PARKING
          </Text>
          <Text style={{ color: '#FFF', fontSize: 30, fontWeight: '900', letterSpacing: -0.5 }}>Traffic</Text>
        </View>
      </FadeIn>

      {/* ── Recommendation card ── */}
      <FadeIn delay={60}>
        <View style={{
          backgroundColor: rec.urgent ? '#FFF' : '#0D0D0D',
          borderWidth: 1, borderColor: rec.urgent ? '#FFF' : '#1C1C1C',
          padding: 20, borderRadius: 22, marginBottom: 20,
          flexDirection: 'row', alignItems: 'flex-start', gap: 14,
        }}>
          <View style={{
            width: 42, height: 42, borderRadius: 21,
            backgroundColor: rec.urgent ? '#000' : '#161616',
            borderWidth: 1, borderColor: rec.urgent ? '#333' : '#222',
            alignItems: 'center', justifyContent: 'center', marginTop: 1,
          }}>
            <Ionicons name={rec.icon} size={20} color="#FFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{
              color: rec.urgent ? '#000' : '#FFF',
              fontWeight: '900', fontSize: 15, marginBottom: 4, letterSpacing: -0.2,
            }}>
              {rec.title}
            </Text>
            <Text style={{ color: rec.urgent ? '#444' : '#555', fontSize: 12, lineHeight: 18 }}>
              {rec.body}
            </Text>
          </View>
        </View>
      </FadeIn>

      {/* ── Total capacity ── */}
      <FadeIn delay={120}>
        <View style={{
          backgroundColor: '#0D0D0D', borderWidth: 1, borderColor: '#1C1C1C',
          padding: 22, borderRadius: 22, marginBottom: 20,
        }}>
          <Text style={{ color: '#333', fontSize: 9, fontWeight: '800', letterSpacing: 2, marginBottom: 14 }}>
            CAMPUS TOTAL
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', marginBottom: 14 }}>
            <Text style={{ color: '#FFF', fontSize: 56, fontWeight: '900', letterSpacing: -2, lineHeight: 58 }}>
              {totalPct}
            </Text>
            <Text style={{ color: '#333', fontSize: 22, fontWeight: '700', marginBottom: 8, marginLeft: 2 }}>%</Text>
            <Text style={{ color: '#333', fontSize: 13, marginBottom: 10, marginLeft: 8 }}>full</Text>
            <View style={{ marginLeft: 'auto', alignItems: 'flex-end' }}>
              <Text style={{ color: '#FFF', fontSize: 22, fontWeight: '900' }}>{totalFree}</Text>
              <Text style={{ color: '#333', fontSize: 9, fontWeight: '800', letterSpacing: 1 }}>TOTAL FREE</Text>
            </View>
          </View>
          <ProgressBar pct={totalPct} delay={300} />
          <Text style={{ color: '#333', fontSize: 10, fontWeight: '700', marginTop: 10, textAlign: 'right', letterSpacing: 0.5 }}>
            {totalOcc} / {slots.length} SPOTS TAKEN
          </Text>
        </View>
      </FadeIn>

      {/* ── Zone comparison ── */}
      <Text style={{ color: '#333', fontSize: 9, fontWeight: '800', letterSpacing: 2, marginBottom: 12 }}>
        ZONE COMPARISON
      </Text>

      <ZoneCard
        zoneKey="CP" label="Central Parking" sublabel="Main campus · Engineering block"
        total={cpSlots.length} occupied={cpOcc} free={cpFree}
        delay={200} isBest={cpIsBest}
      />
      <ZoneCard
        zoneKey="MT" label="Mother Teresa Rd" sublabel="Side entrance · Arts & Science"
        total={mtSlots.length} occupied={mtOcc} free={mtFree}
        delay={270} isBest={!cpIsBest}
      />

      {/* ── Vehicle type split ── */}
      <FadeIn delay={340}>
        <Text style={{ color: '#333', fontSize: 9, fontWeight: '800', letterSpacing: 2, marginBottom: 12, marginTop: 8 }}>
          BY VEHICLE TYPE
        </Text>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {[
            { label: '2-Wheeler', icon: 'bicycle-outline', total: total2W, occ: occ2W },
            { label: '4-Wheeler', icon: 'car-sport-outline', total: total4W, occ: occ4W },
          ].map(({ label, icon, total, occ }) => {
            const pct = total === 0 ? 0 : Math.round((occ / total) * 100);
            const free = total - occ;
            return (
              <View key={label} style={{
                flex: 1, backgroundColor: '#0D0D0D',
                borderWidth: 1, borderColor: '#1C1C1C',
                borderRadius: 18, padding: 16,
              }}>
                <Ionicons name={icon as any} size={18} color="#333" style={{ marginBottom: 10 }} />
                <Text style={{ color: '#FFF', fontSize: 20, fontWeight: '900', letterSpacing: -0.5 }}>{free}</Text>
                <Text style={{ color: '#444', fontSize: 9, fontWeight: '800', letterSpacing: 1, marginBottom: 10 }}>
                  FREE · {label.toUpperCase()}
                </Text>
                <ProgressBar pct={pct} delay={400} />
                <Text style={{ color: '#2A2A2A', fontSize: 9, fontWeight: '700', marginTop: 8 }}>
                  {occ}/{total} · {pct}%
                </Text>
              </View>
            );
          })}
        </View>
      </FadeIn>
    </ScrollView>
  );
}