import Ionicons from '@expo/vector-icons/Ionicons';
import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import type { ComponentProps } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '@/components/StateViews';
import { Button } from '@/components/Button';
import { API_URL } from '@/lib/api';
import { colors, radius, spacing } from '@/lib/theme';
import { useAuthStore } from '@/store/auth';

type IconName = ComponentProps<typeof Ionicons>['name'];

export default function AccountScreen() {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const logout = useAuthStore((s) => s.logout);
  const queryClient = useQueryClient();

  if (!token || !user) {
    return (
      <View style={styles.flex}>
        <EmptyState
          icon="person-circle-outline"
          title="Ingresá a tu cuenta"
          text="Iniciá sesión para guardar favoritos, comprar y ver tus pedidos."
          actionTitle="Iniciar sesión"
          onAction={() => router.push('/login')}
        />
        <View style={styles.registerWrap}>
          <Button title="Crear una cuenta" variant="ghost" onPress={() => router.push('/register')} />
        </View>
      </View>
    );
  }

  const confirmLogout = () =>
    Alert.alert('Cerrar sesión', '¿Querés cerrar tu sesión?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Cerrar sesión',
        style: 'destructive',
        onPress: async () => {
          await logout();
          queryClient.removeQueries({ queryKey: ['favorites'] });
          queryClient.removeQueries({ queryKey: ['orders'] });
          queryClient.removeQueries({ queryKey: ['order'] });
        },
      },
    ]);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.profile}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user.username.slice(0, 1).toUpperCase()}</Text>
        </View>
        <View style={styles.flex}>
          <Text style={styles.username}>{user.username}</Text>
          <Text style={styles.email}>{user.email}</Text>
        </View>
      </View>

      <View style={styles.menu}>
        <MenuItem icon="receipt-outline" label="Mis compras" onPress={() => router.push('/orders')} />
        <MenuItem icon="heart-outline" label="Mis favoritos" onPress={() => router.navigate('/favorites')} />
        <MenuItem icon="cart-outline" label="Mi carrito" onPress={() => router.navigate('/cart')} />
      </View>

      <View style={styles.menu}>
        <MenuItem icon="log-out-outline" label="Cerrar sesión" onPress={confirmLogout} danger />
      </View>

      <Text style={styles.server}>Servidor: {API_URL}</Text>
    </ScrollView>
  );
}

function MenuItem({ icon, label, onPress, danger }: { icon: IconName; label: string; onPress: () => void; danger?: boolean }) {
  const color = danger ? colors.danger : colors.text;
  return (
    <Pressable style={({ pressed }) => [styles.item, pressed && styles.pressed]} onPress={onPress}>
      <Ionicons name={icon} size={22} color={color} />
      <Text style={[styles.itemLabel, { color }]}>{label}</Text>
      {!danger && <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  registerWrap: { paddingHorizontal: 32, paddingBottom: 32 },
  content: { padding: spacing.lg, gap: spacing.lg },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: radius.lg,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 24, fontWeight: '800' },
  username: { fontSize: 18, fontWeight: '700', color: colors.text },
  email: { fontSize: 14, color: colors.textMuted },
  menu: { backgroundColor: colors.surface, borderRadius: radius.lg, overflow: 'hidden' },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  pressed: { backgroundColor: colors.background },
  itemLabel: { flex: 1, fontSize: 16, fontWeight: '600' },
  server: { textAlign: 'center', color: colors.textMuted, fontSize: 12 },
});
