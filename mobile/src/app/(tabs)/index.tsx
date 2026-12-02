import Ionicons from '@expo/vector-icons/Ionicons';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProductCard } from '@/components/ProductCard';
import { EmptyState, ErrorView, Loading } from '@/components/StateViews';
import { useDebounce } from '@/hooks/useDebounce';
import { api, SORT_LABELS } from '@/lib/api';
import { colors, radius, spacing } from '@/lib/theme';
import { activeFiltersCount, useFiltersStore } from '@/store/filters';

const PAGE_SIZE = 10;

export default function CatalogScreen() {
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const debouncedSearch = useDebounce(search);

  const brands = useFiltersStore((s) => s.brands);
  const minPrice = useFiltersStore((s) => s.minPrice);
  const maxPrice = useFiltersStore((s) => s.maxPrice);
  const inStock = useFiltersStore((s) => s.inStock);
  const onSale = useFiltersStore((s) => s.onSale);
  const sort = useFiltersStore((s) => s.sort);
  const filtersCount = activeFiltersCount({ brands, minPrice, maxPrice, inStock, onSale, sort });

  const filters = useMemo(
    () => ({ search: debouncedSearch, category, brands, minPrice, maxPrice, inStock, onSale, sort }),
    [debouncedSearch, category, brands, minPrice, maxPrice, inStock, onSale, sort]
  );

  const categories = useQuery({ queryKey: ['categories'], queryFn: api.getCategories, staleTime: 5 * 60_000 });

  const products = useInfiniteQuery({
    queryKey: ['products', filters],
    queryFn: ({ pageParam }) => api.getProducts(filters, pageParam, PAGE_SIZE),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.pagination.page < last.pagination.pageCount ? last.pagination.page + 1 : undefined,
  });

  const items = products.data?.pages.flatMap((p) => p.items) ?? [];
  const total = products.data?.pages[0]?.pagination.total ?? 0;

  const header = (
    <View>
      <View style={styles.chipsWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          <Chip label="Todo" active={!category} onPress={() => setCategory(null)} />
          {categories.data?.map((c) => (
            <Chip
              key={c.id}
              label={c.name}
              active={category === c.slug}
              onPress={() => setCategory(category === c.slug ? null : c.slug)}
            />
          ))}
        </ScrollView>
      </View>
      <View style={styles.toolbar}>
        <Text style={styles.results}>
          {products.isSuccess ? `${total} ${total === 1 ? 'producto' : 'productos'}` : ' '}
        </Text>
        <Pressable style={styles.filterBtn} onPress={() => router.push('/filters')}>
          <Ionicons name="options-outline" size={18} color={colors.primary} />
          <Text style={styles.filterText}>{SORT_LABELS[sort]}</Text>
          {filtersCount > 0 && (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{filtersCount}</Text>
            </View>
          )}
        </Pressable>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={[styles.top, { paddingTop: insets.top + spacing.sm }]}>
        <Text style={styles.title}>TechStore</Text>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar productos, marcas..."
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
            autoCorrect={false}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </Pressable>
          )}
        </View>
      </View>

      {products.isPending ? (
        <>
          {header}
          <Loading />
        </>
      ) : products.isError ? (
        <ErrorView message={products.error.message} onRetry={() => products.refetch()} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => String(item.id)}
          numColumns={2}
          ListHeaderComponent={header}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={styles.cell}>
              <ProductCard product={item} />
            </View>
          )}
          onEndReached={() => products.hasNextPage && !products.isFetchingNextPage && products.fetchNextPage()}
          onEndReachedThreshold={0.5}
          refreshControl={
            <RefreshControl
              refreshing={products.isRefetching && !products.isFetchingNextPage}
              onRefresh={() => void products.refetch()}
              tintColor={colors.primary}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon="search-outline"
              title="No encontramos productos"
              text="Probá con otra búsqueda o quitá algunos filtros."
            />
          }
          ListFooterComponent={
            products.isFetchingNextPage ? (
              <ActivityIndicator style={styles.footer} color={colors.primary} />
            ) : undefined
          }
          keyboardDismissMode="on-drag"
        />
      )}
    </View>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  top: { backgroundColor: colors.surface, paddingHorizontal: spacing.lg, paddingBottom: spacing.md, gap: spacing.sm },
  title: { fontSize: 26, fontWeight: '800', color: colors.text },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    height: 44,
  },
  searchInput: { flex: 1, fontSize: 15, color: colors.text },
  chipsWrap: { backgroundColor: colors.surface, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
  chips: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md, gap: spacing.sm },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text, fontWeight: '600', fontSize: 13 },
  chipTextActive: { color: '#fff' },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  results: { color: colors.textMuted, fontSize: 13 },
  filterBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  filterText: { color: colors.primary, fontWeight: '700' },
  filterBadge: {
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  filterBadgeText: { color: '#fff', fontSize: 11, fontWeight: '800' },
  list: { paddingBottom: spacing.xl, flexGrow: 1 },
  row: { paddingHorizontal: spacing.md, gap: spacing.md },
  cell: { flex: 1, maxWidth: '50%', marginBottom: spacing.md },
  footer: { marginVertical: spacing.lg },
});
