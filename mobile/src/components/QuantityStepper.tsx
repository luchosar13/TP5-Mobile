import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '@/lib/theme';

type Props = {
  value: number;
  min?: number;
  max: number;
  onChange: (value: number) => void;
};

export function QuantityStepper({ value, min = 1, max, onChange }: Props) {
  const canDec = value > min;
  const canInc = value < max;
  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={() => canDec && onChange(value - 1)}
        style={[styles.btn, !canDec && styles.disabled]}
        hitSlop={6}
        accessibilityLabel="Restar uno"
      >
        <Ionicons name="remove" size={18} color={colors.text} />
      </Pressable>
      <Text style={styles.value}>{value}</Text>
      <Pressable
        onPress={() => canInc && onChange(value + 1)}
        style={[styles.btn, !canInc && styles.disabled]}
        hitSlop={6}
        accessibilityLabel="Sumar uno"
      >
        <Ionicons name="add" size={18} color={colors.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  btn: { paddingHorizontal: 10, paddingVertical: 6 },
  disabled: { opacity: 0.3 },
  value: { minWidth: 28, textAlign: 'center', fontWeight: '700', fontSize: 15, color: colors.text },
});
