import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { useEffect, useState } from 'react';

// 📍 GITAM University, Visakhapatnam Campus
const GITAM_LAT = 17.7816;
const GITAM_LON = 83.3774;
const GEOFENCE_RADIUS_METERS = 300; // 300m radius around campus

export const useGeofence = () => {
  const [distance, setDistance] = useState<number | null>(null);
  const [inCampus, setInCampus] = useState(false);
  const [promptShownToday, setPromptShownToday] = useState(false);

  // Haversine formula to calculate accurate distance
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371e3; // Earth radius in meters
    const toRad = (value: number) => (value * Math.PI) / 180;
    
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; 
  };

  const triggerParkingPrompt = async () => {
    if (promptShownToday) return;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "📍 Arrived at GITAM!",
        body: "Do you need a parking slot today? Tap to reserve.",
      },
      trigger: null, 
    });

    setPromptShownToday(true); 
  };

  useEffect(() => {
    let locationSubscription: Location.LocationSubscription;

    const startTracking = async () => {
      const { status } = await Location.getForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.warn("Location permission denied");
        return;
      }

      // 🔥 This constantly updates as the user moves
      locationSubscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 5000, // Check every 5 seconds
          distanceInterval: 5, // Or every 5 meters moved
        },
        (location) => {
          const { latitude, longitude } = location.coords;
          const currentDistance = calculateDistance(latitude, longitude, GITAM_LAT, GITAM_LON);
          
          setDistance(currentDistance); // State updates instantly

          if (currentDistance <= GEOFENCE_RADIUS_METERS) {
            setInCampus(true);
            triggerParkingPrompt();
          } else {
            setInCampus(false);
          }
        }
      );
    };

    startTracking();

    return () => {
      if (locationSubscription) {
        locationSubscription.remove();
      }
    };
  }, [promptShownToday]);

  return { distance, inCampus };
};