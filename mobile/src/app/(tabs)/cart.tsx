import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { QuantityStepper } from '@/components/QuantityStepper';
import { EmptyState } from '@/components/StateViews';
import { formatPrice } from '@/lib/format';
import { colors, radius, spacing } from '@/lib/theme';
import { cartTotals, MAX_QUANTITY, useCartStore, type CartItem } from '@/store/cart';

export default function CartScreen() {
  const items = useCartStore((s) => s.items);
  const clear = useCartStore((s) => s.clear);
  const totals = cartTotals(items);

  if (items.length === 0) {
    return (
      <EmptyState
        icon="cart-outline"
        title="Tu carrito está vacío"
        text="Agregá productos desde la tienda para empezar tu compra."
        actionTitle="Ir a la tienda"
        onAction={() => router.navigate('/')}
      />
    );
  }

  const confirmClear = () =>
    Alert.alert('Vaciar carrito', '¿Querés quitar todos los productos?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Vaciar', style: 'destructive', onPress: clear },
    ]);

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(i) => String(i.productId)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => <CartRow item={item} />}
        ListFooterComponent={
          <Pressable onPress={confirmClear} style={styles.clear}>
            <Text style={styles.clearText}>Vaciar carrito</Text>
          </Pressable>
        }
      />
      <View style={styles.summary}>
        {totals.discount > 0 && (
          <>
            <SummaryRow label="Subtotal" value={formatPrice(totals.subtotal)} />
            <SummaryRow label="Descuentos" value={`- ${formatPrice(totals.discount)}`} accent />
          </>
        )}
        <SummaryRow label="Total" value={formatPrice(totals.total)} strong />
        <Button title="Continuar compra" onPress={() => router.push('/checkout')} />
      </View>
    </View>
  );
}

function CartRow({ item }: { item: CartItem }) {
  const setQuantity = useCartStore((s) => s.setQuantity);
  const remove = useCartStore((s) => s.remove);
  return (
    <Pressable style={styles.row} onPress={() => router.push(`/product/${item.productId}`)}>
      <Image source={item.imageUrl} style={styles.image} contentFit="cover" />
      <View style={styles.rowBody}>
        <Text style={styles.name} numberOfLines={2}>
          {item.name}
        </Text>
        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatPrice(item.finalPrice)}</Text>
          {item.discountPercent > 0 && <Text style={styles.off}>-{item.discountPercent}%</Text>}
        </View>
        <View style={styles.actions}>
          <QuantityStepper
            value={item.quantity}
            max={Math.min(item.stock, MAX_QUANTITY)}
            onChange={(q) => setQuantity(item.productId, q)}
          />
          <Pressable onPress={() => remove(item.productId)} hitSlop={10} accessibilityLabel="Quitar del carrito">
            <Ionicons name="trash-outline" size={20} color={colors.danger} />
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

function SummaryRow({ label, value, strong, accent }: { label: string; value: string; strong?: boolean; accent?: boolean }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={[styles.summaryLabel, strong && styles.strong]}>{label}</Text>
      <Text style={[styles.summaryValue, strong && styles.strong, accent && styles.accent]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: spacing.lg, gap: spacing.md },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  image: { width: 84, height: 84, borderRadius: radius.md, backgroundColor: colors.border },
  rowBody: { flex: 1, gap: 6 },
  name: { fontSize: 15, fontWeight: '600', color: colors.text },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  price: { fontSize: 16, fontWeight: '800', color: colors.text },
  off: { color: colors.discount, fontWeight: '700', fontSize: 12 },
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  clear: { alignSelf: 'center', padding: spacing.md },
  clearText: { color: colors.danger, fontWeight: '600' },
  summary: {
    backgroundColor: colors.surface,
    padding: spacing.lg,
    gap: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryLabel: { color: colors.textMuted, fontSize: 15 },
  summaryValue: { color: colors.text, fontSize: 15, fontWeight: '600' },
  strong: { color: colors.text, fontSize: 19, fontWeight: '800', marginBottom: spacing.sm },
  accent: { color: colors.success },
});
