import { Stack } from "expo-router";

export default function OperationalLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="add-operational" />
    </Stack>
  );
}
