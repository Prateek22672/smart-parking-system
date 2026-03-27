import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, ReactNode, useContext, useEffect, useState } from "react";

export type StudyTask = {
  id: string;
  title: string;
  duration: number;
  type: "Review" | "Practice" | "Quiz" | "Break";
  completed: boolean;
};

type StudyContextType = {
  studyMinutes: number;
  addMinutes: (mins: number) => void;
  weakTopic: string;
  setWeakTopic: (topic: string) => void;
  schedule: StudyTask[];
  setSchedule: (tasks: StudyTask[]) => void;
  toggleTask: (taskId: string) => void; // New helper
  isLoading: boolean;
};

const StudyContext = createContext<StudyContextType | undefined>(undefined);

export function StudyProvider({ children }: { children: ReactNode }) {
  const [studyMinutes, setStudyMinutes] = useState(0);
  const [weakTopic, setWeakTopic] = useState("Not set yet");
  const [schedule, setSchedule] = useState<StudyTask[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [mins, topic, sched] = await Promise.all([
          AsyncStorage.getItem("studyMinutes"),
          AsyncStorage.getItem("weakTopic"),
          AsyncStorage.getItem("studySchedule")
        ]);
        
        if (mins) setStudyMinutes(parseInt(mins));
        if (topic) setWeakTopic(topic);
        if (sched) setSchedule(JSON.parse(sched));
      } catch (e) {
        console.error("Load error", e);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const addMinutes = (mins: number) => {
    setStudyMinutes((prev) => {
      const newVal = prev + mins;
      AsyncStorage.setItem("studyMinutes", newVal.toString());
      return newVal;
    });
  };

  const updateWeakTopic = (topic: string) => {
    setWeakTopic(topic);
    AsyncStorage.setItem("weakTopic", topic);
  };

  const updateSchedule = (newTasks: StudyTask[]) => {
    // Ensure we store valid task objects
    const formattedTasks = newTasks.map((t, idx) => ({
        ...t,
        id: t.id || `task-${idx}`,
        completed: t.completed ?? false
    }));
    setSchedule(formattedTasks);
    AsyncStorage.setItem("studySchedule", JSON.stringify(formattedTasks));
  };

  const toggleTask = (taskId: string) => {
    setSchedule((prev) => {
        const updated = prev.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t);
        AsyncStorage.setItem("studySchedule", JSON.stringify(updated));
        return updated;
    });
  };

  return (
    <StudyContext.Provider
      value={{ 
        studyMinutes, addMinutes, 
        weakTopic, setWeakTopic: updateWeakTopic,
        schedule, setSchedule: updateSchedule, 
        toggleTask, isLoading 
      }}
    >
      {children}
    </StudyContext.Provider>
  );
}

export function useStudy() {
  const context = useContext(StudyContext);
  if (!context) throw new Error("useStudy must be used inside StudyProvider");
  return context;
}