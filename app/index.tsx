import { Redirect } from "expo-router";

export default function Index() {
  // It will automatically trigger the _layout.tsx logic to decide where to go
  return <Redirect href="/(tabs)/dashboard" />;
}