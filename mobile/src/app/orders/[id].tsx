import Ionicons from '@expo/vector-icons/Ionicons';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { OrderStatusBadge } from '@/components/OrderStatusBadge';
import { ErrorView, Loading } from '@/components/StateViews';
import { api } from '@/lib/api';
import { formatDate, formatPrice } from '@/lib/format';
import type { OrderStatus } from '@/lib/types';
import { colors, radius, spacing } from '@/lib/theme';

const STEPS: { status: OrderStatus; label: string }[] = [
  { status: 'confirmada', label: 'Confirmada' },
  { status: 'en_preparacion', label: 'En preparación' },
  { status: 'enviada', label: 'Enviada' },
  { status: 'entregada', label: 'Entregada' },
];

export default function OrderDetailScreen() {
  const { id, success } = useLocalSearchParams<{ id: string; success?: string }>();
  const orderId = Number(id);
  const { data: order, isPending, isError, error, refetch, isRefetching } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => api.getOrder(orderId),
  });

  if (isPending) return <Loading />;
  if (isError) return <ErrorView message={error.message} onRetry={refetch} />;

  const currentStep = STEPS.findIndex((s) => s.status === order.status);

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} tintColor={colors.primary} />}
    >
      {success === '1' && (
        <View style={styles.success}>
          <Ionicons name="checkmark-circle" size={48} color={colors.success} />
          <Text style={styles.successTitle}>¡Compra confirmada!</Text>
          <Text style={styles.successText}>Te avisaremos cuando tu pedido cambie de estado.</Text>
        </View>
      )}

      <View style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.code}>{order.code}</Text>
          <OrderStatusBadge status={order.status} />
        </View>
        <Text style={styles.date}>{formatDate(order.createdAt)}</Text>

        {order.status === 'cancelada' ? (
          <Text style={styles.cancelled}>Esta compra fue cancelada.</Text>
        ) : (
          <View style={styles.steps}>
            {STEPS.map((step, i) => {
              const done = i <= currentStep;
              return (
                <View key={step.status} style={styles.step}>
                  <View style={[styles.stepDot, done && styles.stepDotDone]}>
                    {done && <Ionicons name="checkmark" size={12} color="#fff" />}
                  </View>
                  <Text style={[styles.stepLabel, done && styles.stepLabelDone]}>{step.label}</Text>
                </View>
              );
            })}
          </View>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Productos</Text>
        {order.items.map((item) => (
          <Pressable
            key={item.id}
            style={styles.item}
            disabled={!item.productId}
            onPress={() => item.productId && router.push(`/product/${item.productId}`)}
          >
            <Image source={item.image?.thumbnailUrl} style={styles.image} contentFit="cover" />
            <View style={styles.itemBody}>
              <Text style={styles.itemName} numberOfLines={2}>
                {item.productName}
              </Text>
              <Text style={styles.itemMeta}>
                {item.quantity} × {formatPrice(item.finalUnitPrice)}
                {item.discountPercent > 0 ? `  (-${item.discountPercent}%)` : ''}
              </Text>
            </View>
            <Text style={styles.itemTotal}>{formatPrice(item.subtotal)}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.card}>
        <Row label="Subtotal" value={formatPrice(order.subtotal)} />
        {order.discountTotal > 0 && <Row label="Descuentos" value={`- ${formatPrice(order.discountTotal)}`} accent />}
        <Row label="Envío" value="Gratis" accent />
        <View style={styles.divider} />
        <Row label="Total" value={formatPrice(order.total)} strong />
      </View>
    </ScrollView>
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
  content: { padding: spacing.lg, gap: spacing.lg },
  success: {
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.successSoft,
    borderRadius: radius.lg,
    padding: spacing.xl,
  },
  successTitle: { fontSize: 20, fontWeight: '800', color: colors.success },
  successText: { color: colors.text, textAlign: 'center' },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.md },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  code: { fontSize: 16, fontWeight: '800', color: colors.text },
  date: { color: colors.textMuted, marginTop: -spacing.sm },
  cancelled: { color: colors.danger, fontWeight: '600' },
  steps: { gap: spacing.sm },
  step: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stepDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotDone: { backgroundColor: colors.primary, borderColor: colors.primary },
  stepLabel: { color: colors.textMuted },
  stepLabelDone: { color: colors.text, fontWeight: '600' },
  item: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  image: { width: 56, height: 56, borderRadius: radius.sm, backgroundColor: colors.border },
  itemBody: { flex: 1, gap: 2 },
  itemName: { color: colors.text, fontWeight: '600' },
  itemMeta: { color: colors.textMuted, fontSize: 13 },
  itemTotal: { color: colors.text, fontWeight: '700' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  rowLabel: { color: colors.textMuted, fontSize: 15 },
  rowValue: { color: colors.text, fontSize: 15, fontWeight: '600' },
  strong: { color: colors.text, fontSize: 19, fontWeight: '800' },
  accent: { color: colors.success },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
});
