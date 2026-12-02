import { StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '@/lib/theme';

export function StockBadge({ stock }: { stock: number }) {
  const [label, fg, bg] =
    stock <= 0
      ? ['Sin stock', colors.danger, colors.dangerSoft]
      : stock <= 5
        ? [`¡Últimas ${stock} unidades!`, colors.warning, colors.warningSoft]
        : ['En stock', colors.success, colors.successSoft];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.text, { color: fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
  text: { fontSize: 12, fontWeight: '700' },
});
