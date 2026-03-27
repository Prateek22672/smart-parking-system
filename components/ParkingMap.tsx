import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import React, { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    LayoutAnimation,
    PanResponder,
    Platform,
    Text,
    UIManager,
    View
} from 'react-native';
import { useTimer } from '../context/ParkingContext';

const { width } = Dimensions.get('window');

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function FloatingTimer() {
  const { time, isActive, taskName, setFocusMode } = useTimer();
  const [isMini, setIsMini] = useState(true); 

  // --- 1. Refs to access fresh state inside PanResponder ---
  const isMiniRef = useRef(isMini);
  useEffect(() => { isMiniRef.current = isMini; }, [isMini]);

  // --- 2. Logic Helper (With Animation) ---
  const handleTapLogic = () => {
    if (isMiniRef.current) {
        // 🟢 Expand to Bar (Animate)
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setIsMini(false); 
    } else {
        // 🔵 Open Full Screen (No layout animation needed, modal handles it)
        setFocusMode(true); 
    }
  };

  // --- 3. Helper to Collapse (With Animation) ---
  const handleCollapse = () => {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setIsMini(true);
  };

  // --- 4. Draggable Logic ---
  const pan = useRef(new Animated.ValueXY()).current;
  const val = useRef({ x: 0, y: 0 });
  
  useEffect(() => {
    const id = pan.addListener((value) => { val.current = value; });
    return () => pan.removeListener(id);
  }, []);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dx) > 5 || Math.abs(gestureState.dy) > 5;
      },
      onPanResponderGrant: () => {
        pan.setOffset({ x: val.current.x, y: val.current.y });
        pan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: Animated.event(
        [null, { dx: pan.x, dy: pan.y }],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: (_, gestureState) => {
        pan.flattenOffset();
        // Detect Click (Drag < 5px)
        if (Math.abs(gestureState.dx) < 5 && Math.abs(gestureState.dy) < 5) {
            handleTapLogic(); 
        }
      },
    })
  ).current;

  if (!isActive && time === 0) return null;

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <Animated.View
      style={{
        transform: [{ translateX: pan.x }, { translateY: pan.y }],
        position: 'absolute',
        bottom: 120, 
        right: 20,
        zIndex: 200, 
      }}
      {...panResponder.panHandlers}
    >
      {isMini ? (
        // --- 🟢 MINI PILL MODE ---
        <BlurView 
            intensity={80} 
            tint="dark" 
            style={{ 
                borderRadius: 100, 
                overflow: 'hidden', 
                paddingVertical: 10, 
                paddingHorizontal: 14,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.15)',
                shadowColor: "#000",
                shadowOpacity: 0.3,
                shadowRadius: 10,
                shadowOffset: { width: 0, height: 4 }
            }}
        >
            <View className="bg-green-400 w-2 h-2 rounded-full animate-pulse" />
            <Text className="text-white font-bold font-variant-numeric-tabular text-base">
                {formatTime(time)}
            </Text>
        </BlurView>
      ) : (
        // --- 🔵 EXPANDED PILL MODE ---
        <BlurView 
            intensity={90} 
            tint="dark" 
            style={{ 
                borderRadius: 100, 
                overflow: 'hidden',
                minWidth: width * 0.85,
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.15)',
                shadowColor: "#000",
                shadowOpacity: 0.3,
                shadowRadius: 15,
                shadowOffset: { width: 0, height: 6 }
            }}
        >
            <View className="px-6 py-4 flex-row items-center justify-between">
                <View className="flex-row items-center flex-1 mr-4">
                    <View className="bg-green-400 w-2.5 h-2.5 rounded-full mr-3 shadow-lg shadow-green-500/50" />
                    <View>
                        <Text className="text-white/50 text-[10px] uppercase font-bold tracking-widest mb-0.5">
                            Focusing on
                        </Text>
                        <Text className="text-white font-bold text-base leading-5" numberOfLines={1}>
                            {taskName}
                        </Text>
                    </View>
                </View>
                
                <Text className="text-white font-bold text-2xl font-variant-numeric-tabular">
                    {formatTime(time)}
                </Text>

                <View style={{position: 'absolute', top: 12, right: 12}}>
                    <Ionicons 
                        name="chevron-down" 
                        size={18} 
                        color="rgba(255,255,255,0.4)" 
                        onPress={(e) => {
                            e.stopPropagation();
                            handleCollapse(); // Animate collapse
                        }} 
                    />
                </View>
            </View>
        </BlurView>
      )}
    </Animated.View>
  );
}