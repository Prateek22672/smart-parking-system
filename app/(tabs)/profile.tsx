import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import { onValue, ref, update } from 'firebase/database';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Platform,
  ScrollView,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { auth, database } from '../../firebaseConfig';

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

const SectionLabel = ({ text }: { text: string }) => (
  <Text style={{ color: '#333', fontSize: 9, fontWeight: '800', letterSpacing: 2, marginBottom: 10 }}>
    {text}
  </Text>
);

const Divider = () => <View style={{ height: 1, backgroundColor: '#1A1A1A' }} />;

/* ── Score ring ──────────────────────────────────────────── */
const ScoreRing = ({ score, rank }: { score: number; rank: string }) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: score, duration: 1000, delay: 300, useNativeDriver: false }).start();
  }, [score]);

  const getRankColor = () => {
    if (score >= 80) return '#FFF';
    if (score >= 50) return '#888';
    return '#444';
  };

  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <View style={{
        width: 90, height: 90, borderRadius: 45,
        borderWidth: 3, borderColor: getRankColor(),
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: '#0D0D0D',
      }}>
        <Text style={{ color: '#FFF', fontSize: 26, fontWeight: '900', letterSpacing: -1 }}>
          {score}
        </Text>
        <Text style={{ color: '#444', fontSize: 8, fontWeight: '800', letterSpacing: 1 }}>
          / 100
        </Text>
      </View>
      <View style={{
        marginTop: 8, borderWidth: 1, borderColor: '#222',
        paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8,
        backgroundColor: score >= 80 ? '#FFF' : '#0D0D0D',
      }}>
        <Text style={{
          color: score >= 80 ? '#000' : '#555',
          fontSize: 9, fontWeight: '900', letterSpacing: 1.5,
        }}>
          {rank}
        </Text>
      </View>
    </View>
  );
};

/* ── Score breakdown row ─────────────────────────────────── */
const ScoreRow = ({ label, pts, icon }: { label: string; pts: number; icon: any }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 }}>
    <View style={{
      width: 30, height: 30, borderRadius: 8, backgroundColor: '#161616',
      borderWidth: 1, borderColor: '#222', alignItems: 'center', justifyContent: 'center',
    }}>
      <Ionicons name={icon} size={14} color={pts > 0 ? '#FFF' : '#333'} />
    </View>
    <Text style={{ flex: 1, color: pts > 0 ? '#AAA' : '#333', fontSize: 12 }}>{label}</Text>
    <Text style={{ color: pts > 0 ? '#FFF' : '#333', fontWeight: '800', fontSize: 12 }}>
      {pts > 0 ? `+${pts}` : '—'}
    </Text>
  </View>
);

/* ── Toggle row ──────────────────────────────────────────── */
const ToggleRow = ({
  icon, label, sublabel, value, onToggle, isLast,
}: {
  icon: any; label: string; sublabel: string;
  value: boolean; onToggle: () => void; isLast?: boolean;
}) => (
  <>
    <View style={{
      flexDirection: 'row', alignItems: 'center',
      justifyContent: 'space-between', paddingVertical: 14, paddingHorizontal: 16,
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
        <View style={{
          width: 36, height: 36, borderRadius: 10, backgroundColor: '#161616',
          borderWidth: 1, borderColor: '#222', alignItems: 'center', justifyContent: 'center',
        }}>
          <Ionicons name={icon} size={16} color={value ? '#FFF' : '#333'} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: value ? '#FFF' : '#555', fontWeight: '700', fontSize: 13 }}>{label}</Text>
          <Text style={{ color: '#333', fontSize: 10, marginTop: 2 }}>{sublabel}</Text>
        </View>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: '#1A1A1A', true: '#FFF' }}
        thumbColor={value ? '#000' : '#333'}
        ios_backgroundColor="#1A1A1A"
      />
    </View>
    {!isLast && <Divider />}
  </>
);

/* ── Vehicle row ─────────────────────────────────────────── */
const VehicleRow = ({ icon, plate, type, isLast }: {
  icon: any; plate: string; type: string; isLast?: boolean;
}) => (
  <>
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{
          width: 42, height: 42, borderRadius: 12, backgroundColor: '#161616',
          borderWidth: 1, borderColor: '#222', alignItems: 'center', justifyContent: 'center',
        }}>
          <Ionicons name={icon} size={20} color="#FFF" />
        </View>
        <View>
          <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 14, letterSpacing: 1.5 }}>{plate}</Text>
          <Text style={{ color: '#444', fontSize: 11, marginTop: 2 }}>{type}</Text>
        </View>
      </View>
      <View style={{ borderWidth: 1, borderColor: '#222', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 }}>
        <Text style={{ color: '#444', fontSize: 9, fontWeight: '800', letterSpacing: 1 }}>VERIFIED</Text>
      </View>
    </View>
    {!isLast && <Divider />}
  </>
);

/* ── Main ────────────────────────────────────────────────── */
export default function Profile() {
  const router = useRouter();
  const user = auth.currentUser;
  const uid = user?.uid;

  const [activeSlot, setActiveSlot] = useState<string | null>(null);

  // Behaviour score state
  const [score, setScore] = useState(0);
  const [totalParks, setTotalParks] = useState(0);
  const [onTimeVacates, setOnTimeVacates] = useState(0);
  const [noShows, setNoShows] = useState(0);
  const [priorityUnlocked, setPriorityUnlocked] = useState(false);

  // Notification preferences
  const [notifSlotFree, setNotifSlotFree] = useState(true);
  const [notifParkingFull, setNotifParkingFull] = useState(true);
  const [notifOnCampus, setNotifOnCampus] = useState(false);
  const [notifReminder, setNotifReminder] = useState(true);
  const [prefZone, setPrefZone] = useState<'CP' | 'MT' | 'ANY'>('ANY');

  useFocusEffect(
    useCallback(() => {
      AsyncStorage.getItem('activeSlot').then((s) => setActiveSlot(s));
    }, [])
  );

  // Load user behaviour from Firebase
  useEffect(() => {
    if (!uid) return;
    const userRef = ref(database, `users/${uid}`);
    const unsub = onValue(userRef, (snap) => {
      if (snap.exists()) {
        const d = snap.val();
        const parks = d.totalParks ?? 0;
        const vacates = d.onTimeVacates ?? 0;
        const ns = d.noShows ?? 0;

        setTotalParks(parks);
        setOnTimeVacates(vacates);
        setNoShows(ns);

        // Score formula:
        // +2 per park, +3 per on-time vacate, -10 per no-show, max 100
        const raw = Math.min(100, parks * 2 + vacates * 3 - ns * 10);
        const computed = Math.max(0, raw);
        setScore(computed);
        setPriorityUnlocked(computed >= 70);

        // Load notification prefs
        if (d.notif) {
          setNotifSlotFree(d.notif.slotFree ?? true);
          setNotifParkingFull(d.notif.parkingFull ?? true);
          setNotifOnCampus(d.notif.onCampus ?? false);
          setNotifReminder(d.notif.reminder ?? true);
        }
        if (d.prefZone) setPrefZone(d.prefZone);
      } else {
        // Init new user
        update(userRef, {
          totalParks: 0, onTimeVacates: 0, noShows: 0,
          notif: { slotFree: true, parkingFull: true, onCampus: false, reminder: true },
          prefZone: 'ANY',
        });
      }
    });
    return () => unsub();
  }, [uid]);

  const saveNotifPref = (key: string, val: boolean) => {
    if (!uid) return;
    update(ref(database, `users/${uid}/notif`), { [key]: val });
  };

  const saveZonePref = (zone: 'CP' | 'MT' | 'ANY') => {
    if (!uid) return;
    setPrefZone(zone);
    update(ref(database, `users/${uid}`), { prefZone: zone });
  };

  const getRank = () => {
    if (score >= 80) return 'PRIORITY';
    if (score >= 50) return 'REGULAR';
    return 'NEW';
  };

  const handleLogout = () => {
    const execute = async () => {
      try {
        await signOut(auth);
        await AsyncStorage.removeItem('activeSlot');
        router.replace('/login');
      } catch {
        if (Platform.OS !== 'web') Alert.alert('Error', 'Failed to sign out.');
      }
    };
    if (Platform.OS === 'web') { execute(); return; }
    Alert.alert('Sign Out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: execute },
    ]);
  };

  const studentDetails = {
    admissionNo: '2023000757',
    mobile: '+91 98765 43210',
    passId: '84921',
  };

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
            <Text style={{ color: '#FFF', fontSize: 30, fontWeight: '900', letterSpacing: -0.5 }}>My Profile</Text>
          </View>
          <View style={{
            flexDirection: 'row', alignItems: 'center', gap: 6,
            borderWidth: 1, borderColor: activeSlot ? '#333' : '#1C1C1C',
            backgroundColor: activeSlot ? '#111' : '#0D0D0D',
            paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20,
          }}>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: activeSlot ? '#FFF' : '#2A2A2A' }} />
            <Text style={{ color: activeSlot ? '#FFF' : '#333', fontSize: 10, fontWeight: '800', letterSpacing: 0.5 }}>
              {activeSlot ? `SLOT ${activeSlot}` : 'NOT PARKED'}
            </Text>
          </View>
        </View>
      </FadeIn>

      {/* ── Identity card ── */}
      <FadeIn delay={60}>
        <View style={{ marginBottom: 20 }}>
          <SectionLabel text="IDENTITY" />
          <View style={{ backgroundColor: '#FFF', borderRadius: 22, padding: 22 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 18 }}>
              <View style={{
                width: 52, height: 52, borderRadius: 26, backgroundColor: '#F0F0F0',
                alignItems: 'center', justifyContent: 'center', marginRight: 14,
              }}>
                <Ionicons name="person" size={26} color="#000" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: '#000', fontWeight: '900', fontSize: 16, letterSpacing: -0.3 }}>
                  {user?.displayName || 'Student'}
                </Text>
                <Text style={{ color: '#888', fontSize: 12, marginTop: 2 }} numberOfLines={1}>
                  {user?.email || 'student@gitam.edu'}
                </Text>
              </View>
              <View style={{
                alignItems: 'center', borderWidth: 1, borderColor: '#E5E5E5',
                borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8,
              }}>
                <Text style={{ color: '#888', fontSize: 8, fontWeight: '800', letterSpacing: 1.5 }}>PASS</Text>
                <Text style={{ color: '#000', fontSize: 18, fontWeight: '900', letterSpacing: 2 }}>
                  {studentDetails.passId}
                </Text>
              </View>
            </View>
            <View style={{ height: 1, backgroundColor: '#F0F0F0', marginBottom: 16 }} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <View>
                <Text style={{ color: '#AAA', fontSize: 8, fontWeight: '800', letterSpacing: 1.5, marginBottom: 4 }}>
                  ADMISSION NO.
                </Text>
                <Text style={{ color: '#000', fontWeight: '800', fontSize: 13, letterSpacing: 0.5 }}>
                  {studentDetails.admissionNo}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={{ color: '#AAA', fontSize: 8, fontWeight: '800', letterSpacing: 1.5, marginBottom: 4 }}>
                  MOBILE
                </Text>
                <Text style={{ color: '#000', fontWeight: '800', fontSize: 13 }}>
                  {studentDetails.mobile}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </FadeIn>

      {/* ── Behaviour Score ── */}
      <FadeIn delay={120}>
        <View style={{ marginBottom: 20 }}>
          <SectionLabel text="BEHAVIOUR SCORE & PRIORITY" />
          <View style={{
            backgroundColor: '#0D0D0D', borderWidth: 1,
            borderColor: priorityUnlocked ? '#333' : '#1C1C1C',
            borderRadius: 22, padding: 20,
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 20, marginBottom: 20 }}>
              <ScoreRing score={score} rank={getRank()} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: '#FFF', fontWeight: '900', fontSize: 15, marginBottom: 4 }}>
                  {priorityUnlocked ? '🏆 Priority Access Unlocked' : 'Build Your Score'}
                </Text>
                <Text style={{ color: '#444', fontSize: 12, lineHeight: 17 }}>
                  {priorityUnlocked
                    ? 'You get first pick on slots during peak hours.'
                    : `Reach 70 pts to unlock priority reservation. ${70 - score} pts to go.`}
                </Text>
              </View>
            </View>

            {/* Score breakdown */}
            <View style={{ borderTopWidth: 1, borderColor: '#111', paddingTop: 16 }}>
              <Text style={{ color: '#333', fontSize: 9, fontWeight: '800', letterSpacing: 1.5, marginBottom: 12 }}>
                SCORE BREAKDOWN
              </Text>
              <ScoreRow label="Total parkings completed" pts={totalParks * 2} icon="checkmark-circle-outline" />
              <ScoreRow label="On-time vacates" pts={onTimeVacates * 3} icon="timer-outline" />
              <ScoreRow label="No-shows (penalty)" pts={noShows > 0 ? -(noShows * 10) : 0} icon="close-circle-outline" />
            </View>

            {/* Progress bar to next rank */}
            {!priorityUnlocked && (
              <View style={{ marginTop: 14 }}>
                <View style={{ height: 3, backgroundColor: '#111', borderRadius: 2, overflow: 'hidden' }}>
                  <View style={{
                    height: '100%', borderRadius: 2, backgroundColor: '#FFF',
                    width: `${Math.min(100, (score / 70) * 100)}%`,
                  }} />
                </View>
                <Text style={{ color: '#2A2A2A', fontSize: 9, fontWeight: '700', marginTop: 6, textAlign: 'right' }}>
                  {score}/70 TO PRIORITY
                </Text>
              </View>
            )}
          </View>
        </View>
      </FadeIn>

      {/* ── Location & Zone Preference ── */}
      <FadeIn delay={180}>
        <View style={{ marginBottom: 20 }}>
          <SectionLabel text="ZONE PREFERENCE" />
          <View style={{
            backgroundColor: '#0D0D0D', borderWidth: 1, borderColor: '#1C1C1C',
            borderRadius: 20, padding: 16,
          }}>
            <Text style={{ color: '#555', fontSize: 11, marginBottom: 12, lineHeight: 16 }}>
              Set your preferred parking zone. The app will prioritise slots here when recommending.
            </Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {(['ANY', 'CP', 'MT'] as const).map((zone) => (
                <TouchableOpacity
                  key={zone}
                  onPress={() => saveZonePref(zone)}
                  style={{
                    flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center',
                    backgroundColor: prefZone === zone ? '#FFF' : '#111',
                    borderWidth: 1, borderColor: prefZone === zone ? '#FFF' : '#222',
                  }}
                >
                  <Text style={{
                    color: prefZone === zone ? '#000' : '#444',
                    fontWeight: '800', fontSize: 11, letterSpacing: 0.5,
                  }}>
                    {zone === 'ANY' ? 'Any Zone' : zone === 'CP' ? 'Central P.' : 'MT Road'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </FadeIn>

      {/* ── Notification Preferences ── */}
      <FadeIn delay={220}>
        <View style={{ marginBottom: 20 }}>
          <SectionLabel text="NOTIFICATION PREFERENCES" />
          <View style={{
            backgroundColor: '#0D0D0D', borderWidth: 1, borderColor: '#1C1C1C',
            borderRadius: 20, overflow: 'hidden',
          }}>
            <ToggleRow
              icon="car-outline"
              label="Slot Freed Nearby"
              sublabel="Notify when a slot opens in your preferred zone"
              value={notifSlotFree}
              onToggle={() => { setNotifSlotFree(!notifSlotFree); saveNotifPref('slotFree', !notifSlotFree); }}
            />
            <ToggleRow
              icon="warning-outline"
              label="Parking Full Alert"
              sublabel="Warn before campus hits 90% capacity"
              value={notifParkingFull}
              onToggle={() => { setNotifParkingFull(!notifParkingFull); saveNotifPref('parkingFull', !notifParkingFull); }}
            />
            <ToggleRow
              icon="navigate-outline"
              label="On-Campus Detection"
              sublabel="Auto-prompt to book when you enter campus"
              value={notifOnCampus}
              onToggle={() => { setNotifOnCampus(!notifOnCampus); saveNotifPref('onCampus', !notifOnCampus); }}
            />
            <ToggleRow
              icon="time-outline"
              label="Vacate Reminder"
              sublabel="Remind you 10 min before your slot expires"
              value={notifReminder}
              onToggle={() => { setNotifReminder(!notifReminder); saveNotifPref('reminder', !notifReminder); }}
              isLast
            />
          </View>
        </View>
      </FadeIn>

      {/* ── Vehicles ── */}
      <FadeIn delay={260}>
        <View style={{ marginBottom: 20 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <SectionLabel text="REGISTERED VEHICLES" />
            <TouchableOpacity style={{
              borderWidth: 1, borderColor: '#222',
              paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8,
            }}>
              <Text style={{ color: '#555', fontSize: 10, fontWeight: '800', letterSpacing: 0.5 }}>+ ADD</Text>
            </TouchableOpacity>
          </View>
          <View style={{
            backgroundColor: '#0D0D0D', borderWidth: 1, borderColor: '#1C1C1C',
            borderRadius: 20, overflow: 'hidden',
          }}>
            <VehicleRow icon="car-sport-outline" plate="AP 31 XX 9999" type="4-Wheeler · Authorized" />
            <VehicleRow icon="bicycle-outline" plate="AP 31 YY 1111" type="2-Wheeler · Authorized" isLast />
          </View>
        </View>
      </FadeIn>

      {/* ── Sign out ── */}
      <FadeIn delay={300}>
        <TouchableOpacity
          onPress={handleLogout}
          activeOpacity={0.8}
          style={{
            backgroundColor: '#0D0D0D', borderWidth: 1, borderColor: '#1C1C1C',
            borderRadius: 16, paddingVertical: 16,
            flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
            marginBottom: 20,
          }}
        >
          <Ionicons name="log-out-outline" size={18} color="#444" />
          <Text style={{ color: '#555', fontWeight: '800', fontSize: 14, letterSpacing: 0.3 }}>Sign Out</Text>
        </TouchableOpacity>
      </FadeIn>

      <FadeIn delay={340}>
        <Text style={{ textAlign: 'center', color: '#222', fontSize: 10, fontWeight: '700', letterSpacing: 1 }}>
          GITAM SMART PARKING · v1.0.0
        </Text>
      </FadeIn>
    </ScrollView>
  );
}