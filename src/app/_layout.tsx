import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { Outfit_400Regular } from '@expo-google-fonts/outfit';
import { MaterialSymbols_300Light } from '@expo-google-fonts/material-symbols/300Light';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { BirthdayGreeting } from '@/components/birthday-greeting';
import { AppOpening } from '@/components/app-loader';
import { HomeGate } from '@/components/home-gate';
import { ToastProvider } from '@/components/toast';
import { useTheme } from '@/hooks/use-theme';
import { LanguageProvider } from '@/i18n';
import { AuthProvider, useAuth } from '@/lib/auth';
import { ChoresProvider } from '@/lib/chores';
import { ExpensesProvider } from '@/lib/expenses';
import { HomeProvider, useHomeState } from '@/lib/home';
import { NoticesProvider } from '@/lib/notices';
import { PlacesProvider } from '@/lib/places';
import { PushSetup } from '@/lib/push';
import { RequestsProvider } from '@/lib/requests';
import { UsageTracker } from '@/lib/usage';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Outfit_400Regular,
    PlusJakartaSans_700Bold,
    MaterialSymbols_300Light,
  });

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync();
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <LanguageProvider>
          <AuthProvider>
            <HomeProvider>
              <ExpensesProvider>
                <PlacesProvider>
                  <RequestsProvider>
                    <ChoresProvider>
                      <NoticesProvider>
                        <ToastProvider>
                          <RootStack />
                          <AppOpening />
                        </ToastProvider>
                      </NoticesProvider>
                    </ChoresProvider>
                  </RequestsProvider>
                </PlacesProvider>
              </ExpensesProvider>
            </HomeProvider>
          </AuthProvider>
        </LanguageProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function RootStack() {
  const theme = useTheme();
  const { ready, isSignedIn, mustChangePassword, token } = useAuth();
  const { state } = useHomeState();

  // While the session and then the student's data load, the opening animation (AppOpening) covers the screen.
  if (!ready || (isSignedIn && state.status === 'loading')) return null;
  // Signed in: every screen needs the student's real data; if it can't load, say so.
  if (isSignedIn && state.status !== 'ready') return <HomeGate />;

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          contentStyle: { backgroundColor: theme.background },
        }}>
        <Stack.Protected guard={!isSignedIn}>
          <Stack.Screen name="login" />
          <Stack.Screen name="forgot-password" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="first-access" options={{ animation: 'slide_from_right' }} />
        </Stack.Protected>
        <Stack.Protected guard={isSignedIn && mustChangePassword}>
          <Stack.Screen name="change-password" />
        </Stack.Protected>
        <Stack.Protected guard={isSignedIn && !mustChangePassword}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="nearby" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="emergency" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="phone-stolen/index" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="phone-stolen/help" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="health/index" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="restaurants/index" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="restaurants/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="restaurants/dishes" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="nightlife/index" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="nightlife/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="sports/index" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="services/index" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="services/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="sports/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="admin/index" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="admin/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="beauty/index" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="beauty/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="apartment/cleaning" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="apartment/feedback" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="apartment/payments" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="apartment/checkin" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="apartment/checkout" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="apartment/contract" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="apartment/rules" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="apartment/trash" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="apartment/building" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="apartment/roommates" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="house/visitors" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="house/visitor-edit" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="house/packages" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="house/package-edit" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="house/my-profile" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="expenses/index" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="expenses/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="expenses/edit" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="expenses/settle" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="travel/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="attraction/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="attractions" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="festival/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="profile" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="recap/index" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="recap/[id]" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
          <Stack.Screen name="recap/timeline" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="recap/location" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="calendar" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="events/index" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="first-steps" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="portuguese/index" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="portuguese/[situation]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="portuguese/lesson" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="address" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          {/* Mandatory until signed: no swipe to close. */}
          <Stack.Screen name="rules-intro" options={{ presentation: 'fullScreenModal', gestureEnabled: false, animation: 'fade' }} />
          {/* Once per phone, first of all: the app's language, a small sheet over Accueil (before the rules and the tour). */}
          <Stack.Screen
            name="language-intro"
            // Without its own background: `contentStyle` above would hide Accueil behind the sheet.
            options={{
              presentation: 'transparentModal',
              gestureEnabled: false,
              animation: 'fade',
              contentStyle: { backgroundColor: 'transparent' },
            }}
          />
          {/* Once, right after the rules: notifications and location, explained before the system asks. */}
          <Stack.Screen name="permissions-intro" options={{ presentation: 'fullScreenModal', gestureEnabled: false, animation: 'fade' }} />
          <Stack.Screen name="requests/index" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="requests/new" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="requests/service/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="requests/maintenance" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="requests/stay-change" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="requests/gourmet" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="requests/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="house/chores" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="house/chore-edit" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="notices" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="assistant" options={{ animation: 'slide_from_right' }} />
          {/* Wave 14: feedback to the team, stay survey, refer a friend. */}
          <Stack.Screen name="feedback/index" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="feedback/new" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="survey" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="referral" options={{ animation: 'slide_from_right' }} />
          {/* Conta e comunidade (2026-11-09) */}
          <Stack.Screen name="account-delete" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="community/index" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="community/charter" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="community/post-new" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="community/post/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="community/blocked" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="community/report" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="community/trips/index" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="community/trips/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="community/trips/edit" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="community/groups/index" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="community/groups/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="community/groups/edit" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="community/events/[id]" options={{ animation: 'slide_from_right' }} />
        </Stack.Protected>
      </Stack>
      {isSignedIn && !mustChangePassword && <BirthdayGreeting key={token} />}
      {isSignedIn && !mustChangePassword && <UsageTracker key={`usage-${token}`} />}
      {/* Push notifications (wave 9): permission once after the first run, token to app-house, taps. */}
      {isSignedIn && !mustChangePassword && state.status === 'ready' && (
        <PushSetup key={`push-${token}`} email={state.home.student.email} />
      )}
    </>
  );
}
