import { Stack } from "expo-router";
import './globals.css';
export default function RootLayout() {
  return <Stack>
  
    <Stack.Screen
        name="(auth)/login"
        options={{ headerShown: false }}
    />

      <Stack.Screen
        name="(auth)/register"
        options={{ headerShown: false }}
      />

    <Stack.Screen
    name="(tabs)"
    options = {{headerShown: false}}>
    </Stack.Screen>

    <Stack.Screen
    name="(books)/addBook"
    options={{ headerShown: false}}>
    </Stack.Screen>

    <Stack.Screen
    name="(books)/BookDetail"
    options={{ headerShown: false}}>
    </Stack.Screen>

    </Stack>
}
