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

interface Slot {
  id: string;
  zone: 'CP' | 'MT';
  type: '2W' | '4W';
  isOccupied: boolean;
  row: string;
}

/* ── Fade-in ─────────────────────────────────────────────── */
const FadeIn = ({ delay = 0, children }: { delay?: number; children: React.ReactNode }) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(14)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 380, delay, useNativeDriver: true }),
      Animated.spring(translateY, { toValue: 0, friction: 7, tension: 90, delay, useNativeDriver: true }),
    ]).start();
  }, []);
  return <Animated.View style={{ opacity, transform: [{ translateY }] }}>{children}</Animated.View>;
};

/* ── Slot tile ───────────────────────────────────────────── */
const SlotTile = ({
  slot, isSelected, onPress,
}: {
  slot: Slot; isSelected: boolean; onPress: () => void;
}) => {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    if (slot.isOccupied) return;
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.88, duration: 90, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 4, tension: 200, useNativeDriver: true }),
    ]).start();
    onPress();
  };

  // Extract display label: "CP-A1" → "A1"
  const parts = slot.id.split('-');
  const displayLabel = parts.length >= 2 ? parts.slice(1).join('') : slot.id;

  return (
    <Animated.View style={{ transform: [{ scale }], marginBottom: 8, marginRight: 8 }}>
      <TouchableOpacity
        disabled={slot.isOccupied}
        onPress={handlePress}
        activeOpacity={0.85}
        style={{
          width: 62, height: 62,
          borderRadius: 14,
          borderWidth: 1.5,
          borderColor: slot.isOccupied ? '#1A1A1A' : isSelected ? '#FFF' : '#252525',
          backgroundColor: slot.isOccupied ? '#080808' : isSelected ? '#FFF' : '#111',
          alignItems: 'center', justifyContent: 'center', gap: 4,
        }}
      >
        {slot.isOccupied
          ? <Ionicons name="lock-closed" size={12} color="#1E1E1E" />
          : <Ionicons
              name={slot.type === '2W' ? 'bicycle-outline' : 'car-outline'}
              size={15}
              color={isSelected ? '#000' : '#3A3A3A'}
            />
        }
        <Text style={{
          fontSize: 10, fontWeight: '900', letterSpacing: 0.5,
          color: slot.isOccupied ? '#1E1E1E' : isSelected ? '#000' : '#FFF',
        }}>
          {displayLabel}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

/* ── Main ────────────────────────────────────────────────── */
export default function Slots() {
  const router = useRouter();
  const [activeZone, setActiveZone] = useState<'CP' | 'MT'>('CP');
  const [vehicleType, setVehicleType] = useState<'2W' | '4W'>('2W');
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasExistingBooking, setHasExistingBooking] = useState(false);

  useFocusEffect(
    useCallback(() => {
      AsyncStorage.getItem('activeSlot').then((s) => setHasExistingBooking(!!s));
      setSelectedSlot(null);
    }, [])
  );

  useEffect(() => {
    const unsubscribe = onValue(ref(database, 'parking/slots'), (snap) => {
      if (snap.exists()) {
        const data = snap.val();
        const loaded: Slot[] = Object.keys(data).map((key) => ({
          id: key,
          zone: data[key].zone,
          type: data[key].type,
          isOccupied: data[key].isOccupied ?? false,
          row: data[key].row,
        }));
        console.log('✅ Slots loaded:', loaded.length);
        console.log('Sample:', loaded[0]);
        setSlots(loaded);
      } else {
        console.log('❌ No slots found at parking/slots');
        setSlots([]);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const executeBooking = async () => {
    try {
      await update(ref(database, `parking/slots/${selectedSlot}`), { isOccupied: true });
      await AsyncStorage.setItem('activeSlot', selectedSlot!);
      Alert.alert('Confirmed', 'Parking reserved!');
      router.replace('/(tabs)/dashboard');
    } catch {
      Alert.alert('Error', 'Booking failed.');
    }
  };

  const zoneSlots = slots.filter((s) => s.zone === activeZone && s.type === vehicleType);

  const rows = zoneSlots.reduce<Record<string, Slot[]>>((acc, s) => {
    const r = s.row ?? s.id.charAt(s.id.indexOf('-') + 1); // fallback
    acc[r] = acc[r] ? [...acc[r], s] : [s];
    return acc;
  }, {});

  const freeCount = zoneSlots.filter((s) => !s.isOccupied).length;
  const totalCount = zoneSlots.length;
  const cpFree = slots.filter((s) => s.zone === 'CP' && !s.isOccupied).length;
  const mtFree = slots.filter((s) => s.zone === 'MT' && !s.isOccupied).length;

  if (loading)
    return (
      <View style={{ flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color="#FFF" size="large" />
      </View>
    );

  return (
    <View style={{ flex: 1, backgroundColor: '#000', paddingTop: 64, paddingHorizontal: 20 }}>

      {/* ── Header ── */}
      <FadeIn delay={0}>
        <View style={{ marginBottom: 24 }}>
          <Text style={{ color: '#333', fontSize: 10, fontWeight: '800', letterSpacing: 2, marginBottom: 4 }}>
            GITAM SMART PARKING
          </Text>
          <Text style={{ color: '#FFF', fontSize: 30, fontWeight: '900', letterSpacing: -0.5 }}>
            Park
          </Text>
        </View>
      </FadeIn>

      {hasExistingBooking ? (
        <FadeIn delay={80}>
          <View style={{
            backgroundColor: '#0D0D0D', borderWidth: 1, borderColor: '#222',
            padding: 28, borderRadius: 24, alignItems: 'center', marginTop: 32,
          }}>
            <View style={{
              width: 64, height: 64, borderRadius: 32, backgroundColor: '#1A1A1A',
              alignItems: 'center', justifyContent: 'center', marginBottom: 16,
            }}>
              <Ionicons name="warning-outline" size={28} color="#FFF" />
            </View>
            <Text style={{ color: '#FFF', fontSize: 18, fontWeight: '800', textAlign: 'center', marginBottom: 8 }}>
              Active Booking Detected
            </Text>
            <Text style={{ color: '#444', textAlign: 'center', fontSize: 13, lineHeight: 20, marginBottom: 24 }}>
              Vacate your current spot from the dashboard before booking a new one.
            </Text>
            <View style={{ height: 1, backgroundColor: '#1A1A1A', width: '100%', marginBottom: 24 }} />
            <TouchableOpacity
              onPress={() => router.push('/(tabs)/dashboard')}
              style={{ backgroundColor: '#FFF', paddingHorizontal: 36, paddingVertical: 14, borderRadius: 14 }}
            >
              <Text style={{ color: '#000', fontWeight: '800', fontSize: 14 }}>Go to Dashboard</Text>
            </TouchableOpacity>
          </View>
        </FadeIn>
      ) : (
        <>
          {/* ── Zone tabs ── */}
          <FadeIn delay={60}>
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 14 }}>
              {(['CP', 'MT'] as const).map((zone) => {
                const free = zone === 'CP' ? cpFree : mtFree;
                const isActive = activeZone === zone;
                return (
                  <TouchableOpacity
                    key={zone}
                    onPress={() => { setActiveZone(zone); setSelectedSlot(null); }}
                    style={{
                      flex: 1, borderRadius: 16,
                      backgroundColor: isActive ? '#FFF' : '#0D0D0D',
                      borderWidth: 1, borderColor: isActive ? '#FFF' : '#1C1C1C',
                      padding: 14,
                    }}
                  >
                    <Text style={{
                      color: isActive ? '#000' : '#444',
                      fontSize: 9, fontWeight: '800', letterSpacing: 1.5, marginBottom: 4,
                    }}>
                      {zone === 'CP' ? 'CENTRAL PARKING' : 'MOTHER TERESA RD'}
                    </Text>
                    <Text style={{
                      color: isActive ? '#000' : '#FFF',
                      fontSize: 22, fontWeight: '900', letterSpacing: -0.5,
                    }}>
                      {free}
                    </Text>
                    <Text style={{ color: isActive ? '#555' : '#333', fontSize: 10, fontWeight: '700', marginTop: 1 }}>
                      free slots
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </FadeIn>

          {/* ── Vehicle toggle ── */}
          <FadeIn delay={120}>
            <View style={{
              flexDirection: 'row', backgroundColor: '#0D0D0D',
              borderRadius: 14, padding: 4, marginBottom: 20,
              borderWidth: 1, borderColor: '#1C1C1C',
            }}>
              {(['2W', '4W'] as const).map((type) => (
                <TouchableOpacity
                  key={type}
                  onPress={() => { setVehicleType(type); setSelectedSlot(null); }}
                  style={{
                    flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 11,
                    backgroundColor: vehicleType === type ? '#FFF' : 'transparent',
                  }}
                >
                  <Text style={{
                    color: vehicleType === type ? '#000' : '#444',
                    fontWeight: '800', fontSize: 13,
                  }}>
                    {type === '2W' ? '2-Wheeler' : '4-Wheeler'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </FadeIn>

          {/* ── Count row ── */}
          <FadeIn delay={160}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
              <Text style={{ color: '#2A2A2A', fontSize: 9, fontWeight: '800', letterSpacing: 1.5 }}>
                {totalCount} SLOTS
              </Text>
              <Text style={{
                color: freeCount > 0 ? '#FFF' : '#2A2A2A',
                fontSize: 9, fontWeight: '800', letterSpacing: 1.5,
              }}>
                {freeCount} FREE
              </Text>
            </View>
          </FadeIn>

          {/* ── Grid ── */}
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 160 }}>
            {Object.entries(rows).sort().map(([rowLabel, rowSlots], idx) => (
              <FadeIn key={rowLabel} delay={180 + idx * 60}>
                <View style={{ marginBottom: 22 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                    <Text style={{ color: '#252525', fontSize: 9, fontWeight: '800', letterSpacing: 2 }}>
                      ROW {rowLabel}
                    </Text>
                    <View style={{ flex: 1, height: 1, backgroundColor: '#111' }} />
                    <Text style={{ color: '#252525', fontSize: 9, fontWeight: '700' }}>
                      {rowSlots.filter((s) => !s.isOccupied).length}/{rowSlots.length} free
                    </Text>
                  </View>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                    {rowSlots.map((slot) => (
                      <SlotTile
                        key={slot.id}
                        slot={slot}
                        isSelected={selectedSlot === slot.id}
                        onPress={() => setSelectedSlot(selectedSlot === slot.id ? null : slot.id)}
                      />
                    ))}
                  </View>
                </View>
              </FadeIn>
            ))}

            {zoneSlots.length === 0 && (
              <FadeIn delay={200}>
                <View style={{ alignItems: 'center', paddingTop: 60 }}>
                  <Ionicons name="car-outline" size={36} color="#1A1A1A" />
                  <Text style={{ color: '#2A2A2A', fontSize: 13, fontWeight: '700', marginTop: 14 }}>
                    No {vehicleType} slots in this zone
                  </Text>
                  {/* Debug: show raw count */}
                  <Text style={{ color: '#1A1A1A', fontSize: 10, marginTop: 6 }}>
                    Total loaded: {slots.length} slots
                  </Text>
                </View>
              </FadeIn>
            )}
          </ScrollView>

          {/* ── Legend ── */}
          {!selectedSlot && (
            <View style={{ position: 'absolute', bottom: 100, left: 20, flexDirection: 'row', gap: 16 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#FFF' }} />
                <Text style={{ color: '#444', fontSize: 9, fontWeight: '800', letterSpacing: 0.5 }}>FREE</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#111', borderWidth: 1, borderColor: '#222' }} />
                <Text style={{ color: '#444', fontSize: 9, fontWeight: '800', letterSpacing: 0.5 }}>TAKEN</Text>
              </View>
            </View>
          )}

          {/* ── CTA ── */}
          {selectedSlot && (
            <View style={{ position: 'absolute', bottom: 100, left: 20, right: 20 }}>
              <TouchableOpacity
                onPress={() =>
                  Alert.alert('Reserve Slot', `Confirm ${selectedSlot}?`, [
                    { text: 'Cancel' },
                    { text: 'Reserve', onPress: executeBooking },
                  ])
                }
                style={{
                  backgroundColor: '#FFF', paddingVertical: 17, borderRadius: 16,
                  alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 10,
                  shadowColor: '#FFF', shadowOffset: { width: 0, height: 0 },
                  shadowOpacity: 0.12, shadowRadius: 20, elevation: 10,
                }}
              >
                <Ionicons name="checkmark-circle" size={20} color="#000" />
                <Text style={{ color: '#000', fontWeight: '900', fontSize: 15 }}>
                  Reserve {selectedSlot}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </>
      )}
    </View>
  );
}