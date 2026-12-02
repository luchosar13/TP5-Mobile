import { StyleSheet, Text, View } from 'react-native';
import type { OrderStatus } from '@/lib/types';
import { colors, radius } from '@/lib/theme';

const STATUS: Record<OrderStatus, { label: string; fg: string; bg: string }> = {
  confirmada: { label: 'Confirmada', fg: colors.primary, bg: colors.primarySoft },
  en_preparacion: { label: 'En preparación', fg: colors.warning, bg: colors.warningSoft },
  enviada: { label: 'Enviada', fg: '#0369a1', bg: '#e0f2fe' },
  entregada: { label: 'Entregada', fg: colors.success, bg: colors.successSoft },
  cancelada: { label: 'Cancelada', fg: colors.danger, bg: colors.dangerSoft },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const s = STATUS[status] ?? STATUS.confirmada;
  return (
    <View style={[styles.badge, { backgroundColor: s.bg }]}>
      <Text style={[styles.text, { color: s.fg }]}>{s.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
  text: { fontSize: 12, fontWeight: '700' },
});
