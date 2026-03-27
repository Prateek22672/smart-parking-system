import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { Alert, Vibration } from "react-native";
import { useStudy } from "./AuthContext";

type TimerContextType = {
  time: number;
  isActive: boolean;
  taskName: string;
  progress: number;
  isFocusMode: boolean;
  startTimer: (task: string, minutes: number) => void;
  pauseTimer: () => void;
  stopTimer: () => void;
  setFocusMode: (mode: boolean) => void;
};

const TimerContext = createContext<TimerContextType>({} as any);

export const TimerProvider = ({ children }: { children: React.ReactNode }) => {
  const [time, setTime] = useState(0);
  const [initialTime, setInitialTime] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [taskName, setTaskName] = useState("");
  const [isFocusMode, setFocusMode] = useState(false);

  const { addMinutes } = useStudy();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const startTimer = (task: string, minutes: number) => {
    setTaskName(task);
    setTime(minutes * 60);
    setInitialTime(minutes * 60);
    setIsActive(true);
    setFocusMode(true);
  };

  const pauseTimer = () => {
    setIsActive((prev) => !prev);
  };

  const stopTimer = () => {
    setIsActive(false);
    setTime(0);
    setFocusMode(false);
  };

  useEffect(() => {
    if (isActive && time > 0) {
      intervalRef.current = setInterval(() => {
        setTime((prev) => prev - 1);
      }, 1000);
    } else if (time === 0 && isActive) {
      clearInterval(intervalRef.current!);
      setIsActive(false);

      const minutesCompleted = Math.floor(initialTime / 60);
      if (addMinutes) addMinutes(minutesCompleted);

      Vibration.vibrate();
      Alert.alert("Session Complete", `${minutesCompleted} minutes completed.`);
      setFocusMode(false);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive, time]);

  const progress = initialTime ? ((initialTime - time) / initialTime) * 100 : 0;

  return (
    <TimerContext.Provider
      value={{
        time,
        isActive,
        taskName,
        progress,
        isFocusMode,
        startTimer,
        pauseTimer,
        stopTimer,
        setFocusMode,
      }}
    >
      {children}
    </TimerContext.Provider>
  );
};

export const useTimer = () => useContext(TimerContext);
