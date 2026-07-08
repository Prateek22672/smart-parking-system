import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { ref, update } from 'firebase/database';
import { useEffect, useRef, useState } from 'react';
import { database } from '../firebaseConfig';

// ─── Constants ────────────────────────────────────────────────────────────────
// GITAM University, Visakhapatnam campus center
const GITAM_LAT = 17.7833;
const GITAM_LON = 83.3792;
const GEOFENCE_RADIUS_METERS = 500;

// AsyncStorage keys (shared with slots.tsx booking flow)
export const STORAGE_KEYS = {
  ACTIVE_SLOT:       'activeSlot',
  SLOT_BOOKED_AT:    'slotBookedAt',         // epoch ms string
  PARKING_DURATION:  'preferredParkingMinutes', // user-chosen duration
};

// ─── Register notification actions once at module level ──────────────────────
Notifications.setNotificationCategoryAsync('PARKING_EXIT', [
  {
    identifier: 'STILL_USING',
    buttonTitle: '✅ Still Using',
    options: { isDestructive: false, isAuthenticationRequired: false },
  },
  {
    identifier: 'VACATE_NOW',
    buttonTitle: '🚗 Free My Slot',
    options: { isDestructive: true, isAuthenticationRequired: false },
  },
]);

// ─── Helpers ─────────────────────────────────────────────────────────────────
const haversine = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371e3;
  const toRad = (v: number) => (v * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const formatMins = (mins: number) => {
  if (mins < 60) return `${Math.round(mins)} min`;
  const h = Math.floor(mins / 60);
  const m = Math.round(mins % 60);
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
};

// ─── Vacate slot (shared logic used by notification handler & in-app) ─────────
export const vacateSlot = async (slotId: string) => {
  await update(ref(database, `parking/slots/${slotId}`), { isOccupied: false });
  await AsyncStorage.multiRemove([
    STORAGE_KEYS.ACTIVE_SLOT,
    STORAGE_KEYS.SLOT_BOOKED_AT,
    STORAGE_KEYS.PARKING_DURATION,
  ]);
};

// ─── Main hook ────────────────────────────────────────────────────────────────
export const useGeofence = () => {
  const [distance, setDistance]           = useState<number | null>(null);
  const [inCampus, setInCampus]           = useState(false);
  const [promptShownToday, setPromptShownToday] = useState(false);

  // Refs so callbacks always see fresh state without re-creating PanResponder / subscriptions
  const wasInCampus       = useRef(false);
  const exitNotifSent     = useRef(false);  // prevent double-fire on same exit

  // ── Build the exit notification body ──────────────────────────────────────
  const buildExitBody = async (slotId: string): Promise<string> => {
    const bookedAt    = await AsyncStorage.getItem(STORAGE_KEYS.SLOT_BOOKED_AT);
    const prefMinsStr = await AsyncStorage.getItem(STORAGE_KEYS.PARKING_DURATION);

    if (bookedAt && prefMinsStr) {
      const elapsedMins  = (Date.now() - parseInt(bookedAt, 10)) / 60_000;
      const prefMins     = parseInt(prefMinsStr, 10);
      const remaining    = prefMins - elapsedMins;

      if (remaining > 2) {
        return (
          `Slot ${slotId} is still reserved. ~${formatMins(remaining)} left on your expected stay. ` +
          `Free it up for others?`
        );
      }
      if (remaining <= 0) {
        return (
          `Your expected ${formatMins(prefMins)} in Slot ${slotId} is up — ` +
          `you've left campus. Vacate now?`
        );
      }
    }

    return `You've left campus but Slot ${slotId} is still reserved. Free it up for others?`;
  };

  // ── Send the actionable exit notification ─────────────────────────────────
  const sendExitNotification = async (slotId: string) => {
    if (exitNotifSent.current) return;
    exitNotifSent.current = true;

    const body = await buildExitBody(slotId);

    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🚗 Still parked at GITAM?',
        body,
        categoryIdentifier: 'PARKING_EXIT',
        data: { slotId, type: 'EXIT_CHECK' },
      },
      trigger: null,   // immediate
    });
  };

  // ── Arrival notification ───────────────────────────────────────────────────
  const sendArrivalPrompt = async () => {
    if (promptShownToday) return;
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '📍 Arrived at GITAM!',
        body:  'Do you need a parking slot today? Tap to reserve.',
      },
      trigger: null,
    });
    setPromptShownToday(true);
  };

  // ── Handle user tapping notification actions ───────────────────────────────
  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener(async (response) => {
      const data     = response.notification.request.content.data as Record<string, string>;
      const actionId = response.actionIdentifier;

      if (data?.type !== 'EXIT_CHECK') return;

      const { slotId } = data;

      if (actionId === 'VACATE_NOW') {
        // ── User chose "Free My Slot" from the notification ──
        try {
          await vacateSlot(slotId);
          exitNotifSent.current = false;

          await Notifications.scheduleNotificationAsync({
            content: {
              title: '✅ Slot Freed',
              body:  `Slot ${slotId} is now available for others. Thanks!`,
            },
            trigger: null,
          });
        } catch {
          // Silently fail; user can vacate from dashboard
        }

      } else if (actionId === 'STILL_USING') {
        // ── User is still using — remind again in 30 min ──
        exitNotifSent.current = false;  // allow another exit notif later

        await Notifications.scheduleNotificationAsync({
          content: {
            title: '⏰ Parking Reminder',
            body:  `Remember to vacate Slot ${slotId} when you're done!`,
            categoryIdentifier: 'PARKING_EXIT',
            data: { slotId, type: 'EXIT_CHECK' },
          },
          trigger: {
            type:    Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
            seconds: 30 * 60,   // 30 minutes
          },
        });

      } else if (actionId === Notifications.DEFAULT_ACTION_IDENTIFIER) {
        // ── User tapped the notification banner itself ──
        // The app will open; dashboard will show the active slot naturally.
      }
    });

    return () => sub.remove();
  }, []);

  // ── Location watcher ──────────────────────────────────────────────────────
  useEffect(() => {
    let subscription: Location.LocationSubscription | null = null;

    const startTracking = async () => {
      const { status } = await Location.getForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.warn('[Geofence] Location permission denied');
        return;
      }

      subscription = await Location.watchPositionAsync(
        {
          accuracy:         Location.Accuracy.High,
          timeInterval:     5_000,   // every 5 s
          distanceInterval: 5,       // or every 5 m moved
        },
        async ({ coords: { latitude, longitude } }) => {
          const d = haversine(latitude, longitude, GITAM_LAT, GITAM_LON);
          setDistance(d);

          const nowInside = d <= GEOFENCE_RADIUS_METERS;

          if (nowInside) {
            // ── Entered (or still inside) campus ──
            setInCampus(true);
            exitNotifSent.current = false;   // reset so next exit will fire
            sendArrivalPrompt();
          } else {
            // ── Outside campus ──
            setInCampus(false);

            // Only fire exit logic on the *transition* from inside → outside
            if (wasInCampus.current) {
              const activeSlot = await AsyncStorage.getItem(STORAGE_KEYS.ACTIVE_SLOT);
              if (activeSlot) {
                await sendExitNotification(activeSlot);
              }
            }
          }

          wasInCampus.current = nowInside;
        }
      );
    };

    startTracking();
    return () => { subscription?.remove(); };
  }, [promptShownToday]);   // re-run only if promptShownToday flips

  return { distance, inCampus };
};