import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, BebasNeue_400Regular } from '@expo-google-fonts/bebas-neue';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import * as SplashScreen from 'expo-splash-screen';
import { useAuthStore } from '../src/store/authStore';
import { useSessionStore } from '../src/store/sessionStore';
import { CheckInModal } from '../src/components/CheckInModal';
import { useBarDetection } from '../src/hooks/useBarDetection';
import { Colors } from '../src/theme';

SplashScreen.preventAutoHideAsync();

function AppContent() {
  const { user, isAuthenticated } = useAuthStore();
  const { nearbyBar, showCheckinModal, dismissCheckinModal, startSession } = useSessionStore();

  // Start GPS bar detection when authenticated
  useBarDetection(isAuthenticated);

  const handleCheckIn = async () => {
    if (!user || !nearbyBar) return;
    await startSession(user.id, nearbyBar);
  };

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="session/[id]"
          options={{ presentation: 'card', headerShown: false }}
        />
        <Stack.Screen
          name="bar/[id]"
          options={{ presentation: 'card', headerShown: false }}
        />
        <Stack.Screen
          name="user/[id]"
          options={{ presentation: 'card', headerShown: false }}
        />
      </Stack>

      {/* Global check-in modal */}
      {nearbyBar && (
        <CheckInModal
          bar={nearbyBar}
          visible={showCheckinModal}
          onConfirm={handleCheckIn}
          onDismiss={dismissCheckinModal}
        />
      )}
    </>
  );
}

export default function RootLayout() {
  const { initialize } = useAuthStore();

  const [fontsLoaded] = useFonts({
    BebasNeue_400Regular,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    initialize();
  }, []);

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync();
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" backgroundColor={Colors.bg} />
        <AppContent />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
