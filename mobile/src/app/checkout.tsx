import Ionicons from '@expo/vector-icons/Ionicons';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/StateViews';
import { api, ApiError } from '@/lib/api';
import { formatPrice } from '@/lib/format';
import { colors, radius, spacing } from '@/lib/theme';
import { useIsLoggedIn } from '@/store/auth';
import { cartCount, cartTotals, useCartStore } from '@/store/cart';

export default function CheckoutScreen() {
  const insets = useSafeAreaInsets();
  const loggedIn = useIsLoggedIn();
  const items = useCartStore((s) => s.items);
  const clear = useCartStore((s) => s.clear);
  const remove = useCartStore((s) => s.remove);
  const syncStock = useCartStore((s) => s.syncStock);
  const queryClient = useQueryClient();
  const totals = cartTotals(items);

  const checkout = useMutation({
    mutationFn: () => api.createOrder(items.map((i) => ({ product: i.productId, quantity: i.quantity }))),
    onSuccess: (order) => {
      clear();
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      router.dismissAll();
      router.push({ pathname: '/orders/[id]', params: { id: String(order.id), success: '1' } });
    },
    onError: (error) => {
      if (error instanceof ApiError && error.problems.length) {
        error.problems.forEach((p) => {
          if (p.reason === 'no_disponible') remove(p.productId);
          else syncStock(p.productId, p.available ?? 0);
        });
        queryClient.invalidateQueries({ queryKey: ['products'] });
        Alert.alert(
          'Actualizamos tu carrito',
          `${error.problems.map((p) => `• ${p.message}`).join('\n')}\n\nRevisá las cantidades y volvé a intentar.`,
          [{ text: 'Ver carrito', onPress: () => router.back() }]
        );
        return;
      }
      if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
        router.push('/login');
        return;
      }
      Alert.alert('No se pudo confirmar la compra', error.message);
    },
  });

  if (items.length === 0 && !checkout.isPending) {
    return (
      <EmptyState
        icon="cart-outline"
        title="Tu carrito está vacío"
        actionTitle="Ir a la tienda"
        onAction={() => router.dismissTo('/')}
      />
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Resumen ({cartCount(items)} productos)</Text>
          {items.map((item) => (
            <View key={item.productId} style={styles.itemRow}>
              <Text style={styles.qty}>{item.quantity}×</Text>
              <Text style={styles.itemName} numberOfLines={2}>
                {item.name}
              </Text>
              <Text style={styles.itemTotal}>{formatPrice(item.finalPrice * item.quantity)}</Text>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <Row label="Subtotal" value={formatPrice(totals.subtotal)} />
          {totals.discount > 0 && <Row label="Descuentos" value={`- ${formatPrice(totals.discount)}`} accent />}
          <Row label="Envío" value="Gratis" accent />
          <View style={styles.divider} />
          <Row label="Total" value={formatPrice(totals.total)} strong />
        </View>

        <View style={styles.note}>
          <Ionicons name="information-circle-outline" size={20} color={colors.textMuted} />
          <Text style={styles.noteText}>
            Esta es una compra simulada: no se solicitan datos de pago ni de envío. Los precios y el stock se
            validan al confirmar.
          </Text>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        {loggedIn ? (
          <Button title="Confirmar compra" onPress={() => checkout.mutate()} loading={checkout.isPending} />
        ) : (
          <>
            <Text style={styles.loginHint}>Necesitás iniciar sesión para confirmar la compra.</Text>
            <Button title="Iniciar sesión" onPress={() => router.push('/login')} />
          </>
        )}
      </View>
    </View>
  );
}

function Row({ label, value, strong, accent }: { label: string; value: string; strong?: boolean; accent?: boolean }) {
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, strong && styles.strong]}>{label}</Text>
      <Text style={[styles.rowValue, strong && styles.strong, accent && styles.accent]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.lg },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.md },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  itemRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  qty: { color: colors.textMuted, fontWeight: '700', width: 32 },
  itemName: { flex: 1, color: colors.text },
  itemTotal: { color: colors.text, fontWeight: '700' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  rowLabel: { color: colors.textMuted, fontSize: 15 },
  rowValue: { color: colors.text, fontSize: 15, fontWeight: '600' },
  strong: { color: colors.text, fontSize: 19, fontWeight: '800' },
  accent: { color: colors.success },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
  note: { flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.sm },
  noteText: { flex: 1, color: colors.textMuted, fontSize: 13, lineHeight: 18 },
  footer: {
    padding: spacing.lg,
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  loginHint: { textAlign: 'center', color: colors.textMuted },
});
