import { Ionicons } from "@expo/vector-icons";

export type QuickAction = {
  id: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  prompt: string;
  autoSend: boolean;
};

export const QUICK_ACTIONS: QuickAction[] = [
  {
    id: "timer",
    label: "Focus Timer",
    icon: "timer-outline",
    prompt: "Start a 25 minute Deep Focus timer",
    autoSend: true,
  },
  {
    id: "plan",
    label: "Exam Plan",
    icon: "calendar-outline",
    // Prefix helps backend trigger the Plan Mode JSON logic
    prompt: "CREATE_PLAN::Create a structured study plan for my upcoming exam.",
    autoSend: true,
  },
  {
    id: "explain",
    label: "Explain Like I'm 5",
    icon: "school-outline",
    prompt: "Explain this topic simply like I am 5 years old: ",
    autoSend: false, 
  },
  {
    id: "quiz",
    label: "Quiz Me",
    icon: "help-circle-outline",
    // Prefix ensures the backend strictly returns Quiz JSON
    prompt: "GENERATE_QUIZ::Generate 5 short quiz questions based on this text.",
    autoSend: true,
  },
  {
    id: "summary",
    label: "Summarize",
    icon: "list-outline",
    // Prefix ensures the backend returns Chat Mode (text) and NOT a quiz
    prompt: "ACT_SUMMARIZE::Provide a bullet-point summary of the key takeaways.",
    autoSend: true,
  },
];