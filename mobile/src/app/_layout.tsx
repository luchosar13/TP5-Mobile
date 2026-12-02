import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Loading } from '@/components/StateViews';
import { colors } from '@/lib/theme';
import { useAuthStore } from '@/store/auth';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000 },
  },
});

export default function RootLayout() {
  const hydrated = useAuthStore((s) => s.hydrated);
  const hydrate = useAuthStore((s) => s.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="dark" />
        {!hydrated ? (
          <Loading />
        ) : (
          <Stack
            screenOptions={{
              headerTintColor: colors.text,
              headerTitleStyle: { fontWeight: '700' },
              headerBackButtonDisplayMode: 'minimal',
              contentStyle: { backgroundColor: colors.background },
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="product/[id]" options={{ title: '' }} />
            <Stack.Screen name="filters" options={{ title: 'Filtros y orden', presentation: 'modal' }} />
            <Stack.Screen name="login" options={{ title: 'Iniciar sesión', presentation: 'modal' }} />
            <Stack.Screen name="register" options={{ title: 'Crear cuenta', presentation: 'modal' }} />
            <Stack.Screen name="checkout" options={{ title: 'Confirmar compra' }} />
            <Stack.Screen name="orders/index" options={{ title: 'Mis compras' }} />
            <Stack.Screen name="orders/[id]" options={{ title: 'Detalle de compra' }} />
          </Stack>
        )}
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
