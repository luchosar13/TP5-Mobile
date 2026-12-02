import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { api, SORT_LABELS, type SortOption } from '@/lib/api';
import { colors, radius, spacing } from '@/lib/theme';
import { useFiltersStore } from '@/store/filters';

const parsePrice = (text: string) => {
  const n = Number(text.replace(/\D/g, ''));
  return text.trim() === '' || Number.isNaN(n) ? null : n;
};

export default function FiltersScreen() {
  const insets = useSafeAreaInsets();
  const store = useFiltersStore();
  const [sort, setSort] = useState<SortOption>(store.sort);
  const [brands, setBrands] = useState<string[]>(store.brands);
  const [minPrice, setMinPrice] = useState(store.minPrice?.toString() ?? '');
  const [maxPrice, setMaxPrice] = useState(store.maxPrice?.toString() ?? '');
  const [inStock, setInStock] = useState(store.inStock);
  const [onSale, setOnSale] = useState(store.onSale);

  const brandsQuery = useQuery({ queryKey: ['brands'], queryFn: api.getBrands, staleTime: 5 * 60_000 });

  const toggleBrand = (slug: string) =>
    setBrands((prev) => (prev.includes(slug) ? prev.filter((b) => b !== slug) : [...prev, slug]));

  const min = parsePrice(minPrice);
  const max = parsePrice(maxPrice);
  const invalidRange = min != null && max != null && min > max;

  const apply = () => {
    store.setFilters({ sort, brands, minPrice: min, maxPrice: max, inStock, onSale });
    router.back();
  };

  const clear = () => {
    setSort('featured');
    setBrands([]);
    setMinPrice('');
    setMaxPrice('');
    setInStock(false);
    setOnSale(false);
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.section}>Ordenar por</Text>
        <View style={styles.wrap}>
          {(Object.keys(SORT_LABELS) as SortOption[]).map((key) => (
            <Option key={key} label={SORT_LABELS[key]} active={sort === key} onPress={() => setSort(key)} />
          ))}
        </View>

        <Text style={styles.section}>Marcas</Text>
        <View style={styles.wrap}>
          {brandsQuery.data?.map((b) => (
            <Option key={b.id} label={b.name} active={brands.includes(b.slug)} onPress={() => toggleBrand(b.slug)} />
          ))}
        </View>

        <Text style={styles.section}>Precio</Text>
        <View style={styles.priceRow}>
          <TextInput
            style={styles.input}
            placeholder="Mínimo"
            placeholderTextColor={colors.textMuted}
            keyboardType="number-pad"
            value={minPrice}
            onChangeText={setMinPrice}
          />
          <Text style={styles.dash}>—</Text>
          <TextInput
            style={styles.input}
            placeholder="Máximo"
            placeholderTextColor={colors.textMuted}
            keyboardType="number-pad"
            value={maxPrice}
            onChangeText={setMaxPrice}
          />
        </View>
        {invalidRange && <Text style={styles.error}>El mínimo no puede ser mayor que el máximo</Text>}

        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Solo con stock</Text>
          <Switch value={inStock} onValueChange={setInStock} trackColor={{ true: colors.primary }} />
        </View>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Solo con descuento</Text>
          <Switch value={onSale} onValueChange={setOnSale} trackColor={{ true: colors.primary }} />
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        <Button title="Limpiar" variant="secondary" onPress={clear} style={styles.flex} />
        <Button title="Aplicar" onPress={apply} disabled={invalidRange} style={styles.flex} />
      </View>
    </View>
  );
}

function Option({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.option, active && styles.optionActive]}>
      <Text style={[styles.optionText, active && styles.optionTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  content: { padding: spacing.lg, gap: spacing.sm },
  section: { fontSize: 16, fontWeight: '700', color: colors.text, marginTop: spacing.md },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  option: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionActive: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  optionText: { color: colors.text, fontWeight: '600' },
  optionTextActive: { color: colors.primary },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  input: {
    flex: 1,
    height: 46,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    fontSize: 15,
    color: colors.text,
  },
  dash: { color: colors.textMuted },
  error: { color: colors.danger, fontSize: 13 },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    marginTop: spacing.sm,
  },
  switchLabel: { fontSize: 15, color: colors.text, fontWeight: '600' },
  footer: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  flex: { flex: 1 },
});
