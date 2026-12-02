import { StyleSheet, Text, View } from 'react-native';
import { formatPrice } from '@/lib/format';
import { colors } from '@/lib/theme';

type Props = {
  price: number;
  finalPrice: number;
  discountPercent: number;
  size?: 'sm' | 'lg';
};

export function PriceTag({ price, finalPrice, discountPercent, size = 'sm' }: Props) {
  const lg = size === 'lg';
  return (
    <View>
      {discountPercent > 0 && (
        <View style={styles.row}>
          <Text style={[styles.old, lg && styles.oldLg]}>{formatPrice(price)}</Text>
          <Text style={[styles.off, lg && styles.offLg]}>{discountPercent}% OFF</Text>
        </View>
      )}
      <Text style={[styles.final, lg && styles.finalLg]}>{formatPrice(finalPrice)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  old: { color: colors.textMuted, textDecorationLine: 'line-through', fontSize: 12 },
  oldLg: { fontSize: 15 },
  off: { color: colors.discount, fontWeight: '700', fontSize: 12 },
  offLg: { fontSize: 15 },
  final: { color: colors.text, fontWeight: '800', fontSize: 17 },
  finalLg: { fontSize: 28 },
});
