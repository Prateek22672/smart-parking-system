import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { Modal, Pressable, Text, View } from 'react-native';
import { useTimer } from '../context/ParkingContext';

export default function FocusModal() {
    const { isFocusMode, setFocusMode, time, taskName, pauseTimer, stopTimer, isActive } = useTimer();

    const formatTime = (s: number) => {
        const mins = Math.floor(s / 60);
        const secs = s % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    return (
        <Modal visible={isFocusMode} animationType="fade" transparent>
            <BlurView intensity={100} tint="dark" className="flex-1 justify-center items-center px-6">

                {/* Close Button */}


                <View className="items-center">
                    <View className="bg-indigo-500/20 px-4 py-1 rounded-full border border-indigo-500/50 mb-6">
                        <Text className="text-indigo-300 font-bold text-sm uppercase tracking-widest">
                            Focus Session
                        </Text>
                    </View>

                    <Text className="text-white font-bold text-3xl text-center mb-10">
                        {taskName}
                    </Text>

                    <Text className="text-white font-bold text-5xl leading-tight tracking-tighter mb-10 relative">
                        {formatTime(time)}
                    </Text>
                </View>

                {/* Controls */}
                <View className="flex-row gap-5 items-center space-x-8 mb-10">
                    <Pressable onPress={stopTimer} className="bg-red-500/20 p-6 rounded-full border border-red-500/50">
                        <Ionicons name="stop" size={24} color="#f87171" />
                    </Pressable>

                    <Pressable onPress={pauseTimer} className="bg-white p-4 rounded-full shadow-lg">
                        <Ionicons name={isActive ? "pause" : "play"} size={40} color="#6D5DF6" />
                    </Pressable>
                </View>

                <Pressable
                    onPress={() => setFocusMode(false)}
                    className="relative top-14 right-6 bg-white/10 p-2 rounded-full"
                >
                    <Ionicons name="chevron-down" size={24} color="white" />
                </Pressable>
            </BlurView>
        </Modal>
    );
}